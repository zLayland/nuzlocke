import { q } from '@/lib/db';
import { endpoint, requireUser } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    requireUser(user);
    if (body.follow)
        await q('INSERT INTO follows VALUES($1,$2,now()) ON CONFLICT DO NOTHING', [user, params.id]);
    else
        await q('DELETE FROM follows WHERE following_user_id=$1 AND followed_user_id=$2', [user, params.id]);
    return { ok: true };
});
