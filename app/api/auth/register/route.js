import { q } from '@/lib/db';
import { login } from '@/lib/auth';
import { endpoint, fail } from '@/lib/http';
import bcrypt from 'bcryptjs';

export const POST = endpoint(async ({ body }) => {
    if (!/^[a-zA-Z0-9_]{3,30}$/.test(body.username || '') || !/^\S+@\S+\.\S+$/.test(body.email || '') || typeof body.password !== 'string' || body.password.length < 8 || Buffer.byteLength(body.password) > 72)
        fail('Use a 3-30 character username, valid email, and 8-72 character password');
    const [runRecord] = await q('INSERT INTO users(username,email,password_hash) VALUES($1,$2,$3) RETURNING id', [
        body.username,
        body.email.toLowerCase(),
        await bcrypt.hash(body.password, 12)
    ]);
    await login(runRecord.id);
    return runRecord;
});
