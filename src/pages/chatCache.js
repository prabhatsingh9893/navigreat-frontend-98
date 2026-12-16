// Only the active login can reuse this short-lived, in-memory cache.
let active;
export function chatCache(userId, token) {
    if (!active || active.userId !== userId || active.token !== token) {
        active = { userId, token, threads: new Map() };
    }
    return active;
}

export function mergeMessages(existing, incoming) {
    const byId = new Map();
    for (const msg of [...existing, ...incoming]) {
        const key = msg._id || msg.tempId;
        const previous = byId.get(key);
        byId.set(key, previous?.status === 'read' && msg.status !== 'read' ? previous : msg);
    }
    return [...byId.values()].sort((a, b) =>
        Date.parse(a.timestamp) - Date.parse(b.timestamp) || String(a._id).localeCompare(String(b._id)));
}

export function rememberThread(cache, id, messages) {
    const recent = messages.slice(-30).filter(m => m._id && !String(m._id).startsWith('temp-'));
    const bytes = recent.reduce((n, m) => n + (m.content?.length || 0) + (m.audioUrl?.length || 0), 0);
    cache.threads.delete(id);
    if (!recent.length || bytes > 500000) return;
    if (cache.threads.size >= 6) cache.threads.delete(cache.threads.keys().next().value);
    cache.threads.set(id, { messages: recent, time: Date.now() });
}
