import { useEffect, useState } from 'react';
import { API_BASE_URL } from '../config';

export function useMentorTrial(target) {
    const [result, setResult] = useState(null);
    const [attempt, setAttempt] = useState(0);
    const token = localStorage.getItem('token');
    useEffect(() => {
        if (!target || !token) return;
        const request = new AbortController();
        fetch(`${API_BASE_URL}/messages/trial/${encodeURIComponent(target)}`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: request.signal,
        }).then(async response => {
            if (!response.ok) throw Error();
            const data = await response.json();
            setResult({ ...data, target, attempt });
        }).catch(() => {
            if (!request.signal.aborted) setResult({ target, attempt, failed: true });
        });
        return () => request.abort();
    }, [target, token, attempt]);
    function updateRemaining(balance) {
        setResult(previous => previous && previous.target === target && previous.attempt === attempt &&
            Number.isInteger(balance?.remaining) && Number.isInteger(balance?.paidRemaining)
            ? { ...previous, remaining: Math.min(previous.remaining, balance.remaining),
                paidRemaining: Math.min(previous.paidRemaining, balance.paidRemaining) } : previous);
    }
    return {
        trial: result && result.target === target && result.attempt === attempt ? result : null,
        retryTrial: () => setAttempt(previous => previous + 1),
        updateRemaining,
    };
}
