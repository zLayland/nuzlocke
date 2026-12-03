import { q } from '@/lib/db';
import { endpoint, fail, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    await getRun(user, params.id, true);
    if (!String(body.body || '').trim())
        fail('Post body required');
    return (await q('INSERT INTO posts(playthrough_id,user_id,body,type) VALUES($1,$2,$3,$4) RETURNING *', [params.id, user, body.body, body.type || 'update']))[0];
});
