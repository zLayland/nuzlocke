import { q } from '@/lib/db';
import { endpoint, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    await getRun(user, params.id, true);
    return (await q(`UPDATE playthroughs
        SET name=$2,description=$3,visibility=$4,run_status=$5::run_status,ended_at=CASE WHEN $5::run_status='in_progress' THEN NULL ELSE COALESCE(ended_at,now()) END,updated_at=now()
        WHERE id=$1
        RETURNING *`, [params.id, body.name, body.description, body.visibility, body.run_status]))[0];
});
