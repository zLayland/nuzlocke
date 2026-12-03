export const opts = (s) => s.split('|');
export const pretty = value => String(value ?? '')
    .replace(/[-_]/g, ' ')
    .replace(/(^|\s)\p{Ll}/gu, letter => letter.toUpperCase());
export async function api(path, body) {
    const r = await fetch('/api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json();
    if (!r.ok)
        throw new Error(data.error || 'Request failed');
    return data;
}
export const field = (key, extra = {}) => ({ key, ...extra });
