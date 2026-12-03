import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
function key() {
    const s = process.env.SESSION_SECRET;
    if (!s || s.length < 32)
        throw new Error('Set SESSION_SECRET (at least 32 characters)');
    return new TextEncoder().encode(s);
}
export async function userId() {
    const token = (await cookies()).get('session')?.value;
    if (!token)
        return null;
    try {
        return Number((await jwtVerify(token, key(), { algorithms: ['HS256'] })).payload.sub) || null;
    }
    catch {
        return null;
    }
}
export async function login(id) {
    const token = await new SignJWT({}).setProtectedHeader({ alg: 'HS256' }).setSubject(String(id)).setIssuedAt().setExpirationTime('7d').sign(key());
    (await cookies()).set('session', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 604800 });
}
export async function logout() {
    (await cookies()).delete('session');
}
