import { useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../config';

export default function CreditCheckout({ feature, onPaid }) {
    const token = localStorage.getItem('token');
    const endpoint = `${API_BASE_URL}/credit-checkout`;
    const [pack, setPack] = useState(null);
    const [order, setOrder] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [refresh, setRefresh] = useState(0);
    const creating = useRef(null);
    const locked = useRef(false);

    useEffect(() => {
        const controller = new AbortController();
        fetch(`${endpoint}/${feature}`, {
            headers: { Authorization: `Bearer ${token}` }, signal: controller.signal,
        }).then(async response => {
            if (!response.ok) throw Error();
            const data = await response.json();
            if (!controller.signal.aborted) {
                setPack(data.pack);
                setOrder(data.order);
                setError('');
            }
        }).catch(() => {
            if (!controller.signal.aborted) setError('Could not load checkout.');
        });
        return () => controller.abort();
    }, [endpoint, feature, token, refresh]);

    async function submit(outcome) {
        if (locked.current) return;
        locked.current = true;
        setBusy(true);
        setError('');
        try {
            if (!outcome) creating.current ||= crypto.randomUUID();
            const path = outcome ? `/orders/${order.id}/simulate` : '/orders';
            const response = await fetch(endpoint + path, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(outcome ? { outcome } : { feature, requestId: creating.current }),
            });
            const data = await response.json().catch(() => null);
            if (!response.ok || !data?.order) throw Error(data?.message || 'Could not confirm checkout. Please retry.');
            setOrder(data.order);
            if (!outcome) creating.current = null;
            if (data.order.status === 'paid') onPaid();
        } catch (failure) {
            setError(failure.message);
        } finally {
            locked.current = false;
            setBusy(false);
        }
    }

    const offer = order?.status === 'pending' ? order : pack;
    const price = offer && new Intl.NumberFormat('en-IN', { style: 'currency', currency: offer.currency }).format(offer.amountPaise / 100);
    return <section aria-label="Credit pack checkout"
        className="[&_button]:!w-auto [&_button]:rounded-lg [&_button]:border [&_button]:border-teal-600/40 [&_button]:px-3 [&_button]:py-2 mt-2 grid gap-2 rounded-xl border border-teal-600/30 p-3 text-sm">
        <strong>Test checkout</strong>
        <p>No real money is charged. This flow uses no card details.</p>
        {offer && <p>{pack.label} · {price} one-time · No subscription</p>}
        {error && <p role="alert">{error}</p>}
        {!pack && error && <button type="button" onClick={() => setRefresh(value => value + 1)}>Retry checkout</button>}
        {pack && order?.status !== 'pending' && order?.status !== 'paid' && (
            <button type="button" disabled={busy} onClick={() => submit()}>
                {busy ? 'Opening checkout…' : 'Open test checkout'}
            </button>
        )}
        {order?.status === 'pending' && <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} onClick={() => submit('paid')}>Simulate success</button>
            <button type="button" disabled={busy} onClick={() => submit('failed')}>Simulate failure</button>
            <button type="button" disabled={busy} onClick={() => submit('cancelled')}>Cancel checkout</button>
        </div>}
        {order?.status === 'failed' && <p role="status">Test payment failed. Your credit balance is unchanged.</p>}
        {order?.status === 'cancelled' && <p role="status">Checkout cancelled. Your credit balance is unchanged.</p>}
        {order?.status === 'paid' && <p role="status">{order.credits} test credits added.</p>}
    </section>;
}
