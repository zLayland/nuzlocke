import { userId } from './auth';
import { q } from './db';
export const fail = (message, status = 400) => {
    throw Object.assign(new Error(message), { status });
};
export const visible = `(r.visibility='public' OR r.user_id=$1 OR (r.visibility='followers_only' AND EXISTS(SELECT 1 FROM follows f WHERE f.following_user_id=$1 AND f.followed_user_id=r.user_id)))`;
export function requireUser(user) {
    if (!user)
        fail('Sign in first', 401);
}
export async function getRun(user, id, owner = false) {
    const [r] = await q(`SELECT r.*,g.title,g.pokeapi_version,g.generation FROM playthroughs r
        JOIN games g ON g.id=r.game_id
        WHERE ${visible} AND r.id=$2`, [user, id]);
    if (!r)
        fail('Run not found', 404);
    if (owner && r.user_id !== user)
        fail('Not your run', 403);
    return r;
}
export function endpoint(action) {
    return async function handler(request, context) {
        try {
            const user = await userId();
            const params = await context.params;
            const body = request.method === 'GET' ? {} : await request.json();
            const search = new URL(request.url).searchParams;
            return Response.json(await action({ user, params, body, search }));
        }
        catch (e) {
            if (e.code === '23505')
                return Response.json({ error: 'That entry or party slot already exists' }, { status: 409 });
            if (['23514', '23502', '22P02', '23503'].includes(e.code))
                return Response.json({ error: 'Invalid or missing field values' }, { status: 400 });
            if (!e.status)
                console.error(e);
            return Response.json({ error: e.status ? e.message : 'Server error; check database and server logs' }, { status: e.status || 500 });
        }
    };
}
