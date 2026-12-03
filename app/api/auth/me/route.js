import { q } from '@/lib/db';
import { endpoint } from '@/lib/http';

export const GET = endpoint(async ({ user }) => {
    return user ? (await q('SELECT id,username,bio,profile_img FROM users WHERE id=$1', [user]))[0] : null;
});
