import { q } from '@/lib/db';
import { endpoint, fail, requireUser, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    requireUser(user);
    const [p] = await q('SELECT playthrough_id FROM posts WHERE id=$1', [params.id]);
    if (!p)
        fail('Post not found', 404);
    await getRun(user, p.playthrough_id);
    if (!String(body.body || '').trim())
        fail('Comment required');
    return (await q('INSERT INTO comments(post_id,user_id,body) VALUES($1,$2,$3) RETURNING *', [params.id, user, body.body]))[0];
});
