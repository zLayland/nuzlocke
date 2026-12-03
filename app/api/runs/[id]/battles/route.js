import { q } from '@/lib/db';
import { endpoint, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    await getRun(user, params.id, true);
    return (await q(`INSERT INTO battles(playthrough_id,opponent_name,type,result,description)
        VALUES($1,$2,$3,$4,$5)
        RETURNING *`, [params.id, body.opponent, body.type, body.result, body.description]))[0];
});
