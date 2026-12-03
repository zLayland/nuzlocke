import { q } from '@/lib/db';
import { login } from '@/lib/auth';
import { endpoint, fail } from '@/lib/http';
import bcrypt from 'bcryptjs';

export const POST = endpoint(async ({ body }) => {
    const [runRecord] = await q('SELECT * FROM users WHERE email=$1', [String(body.email).toLowerCase()]);
    if (!runRecord || !(await bcrypt.compare(String(body.password), runRecord.password_hash)))
        fail('Invalid credentials', 401);
    await login(runRecord.id);
    return { id: runRecord.id };
});
