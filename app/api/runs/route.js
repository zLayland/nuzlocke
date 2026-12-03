import { q, tx } from '@/lib/db';
import { poke, slug } from '@/lib/poke';
import { endpoint, fail, visible, requireUser } from '@/lib/http';

export const GET = endpoint(async ({ user, search }) => {
    return q(`SELECT r.*,g.title,s.username FROM playthroughs r
        JOIN games g ON g.id=r.game_id
        JOIN users s ON s.id=r.user_id
        WHERE ${visible} AND ($2::boolean=false OR r.user_id=$1)
        ORDER BY r.started_at DESC`, [user, search.get('mine') === 'true']);
});

export const POST = endpoint(async ({ user, body }) => {
    requireUser(user);
    if (!String(body.name || '').trim())
        fail('Run name required');
    const v = await poke('version/' + slug(body.version));
    const group = await poke('version-group/' + v.version_group.name);
    const gen = await poke('generation/' + group.generation.name);
    return tx(async (query) => {
        const [g] = await query(`INSERT INTO games(title,generation,pokeapi_version)
        VALUES($1,$2,$1)
        ON CONFLICT(title)
        DO UPDATE SET pokeapi_version=EXCLUDED.pokeapi_version,generation=EXCLUDED.generation
        RETURNING id`, [v.name, gen.id]);
        const [runRecord] = await query(`INSERT INTO playthroughs(user_id,game_id,name,description,visibility)
        VALUES($1,$2,$3,$4,$5)
        RETURNING *`, [user, g.id, body.name, body.description || null, body.visibility || 'public']);
        await query('INSERT INTO rulesets(playthrough_id) VALUES($1)', [runRecord.id]);
        return runRecord;
    });
});
