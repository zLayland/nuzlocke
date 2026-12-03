import { tx } from '@/lib/db';
import { poke, pokemon, slug, locationName } from '@/lib/poke';
import { endpoint, fail, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    const runRecord = await getRun(user, params.id, true);
    if (!body.location && !body.area)
        fail('Location required');
    const locationId = body.location || (await poke('location-area/' + slug(body.area))).location.name;
    const location = await poke('location/' + slug(locationId));
    const locationKeys = [location.name, ...location.areas.map(area => area.name)];

    return tx(async (query) => {
        await query('SELECT id FROM playthroughs WHERE id=$1 FOR UPDATE', [params.id]);
        const [rs] = await query('SELECT * FROM rulesets WHERE playthrough_id=$1', [params.id]);
        if (rs.one_encounter_per_location && !body.is_bonus_encounter && !(body.is_shiny && rs.shiny_clause) && (await query(`SELECT 1 FROM encounters e JOIN game_locations l ON l.id=e.location_id
        WHERE e.playthrough_id=$1 AND l.pokeapi_area=ANY($2::varchar[])
        AND NOT e.is_bonus_encounter AND NOT (e.is_shiny AND $3)
        LIMIT 1`, [params.id, locationKeys, rs.shiny_clause])).length)
            fail('Location already used; mark an exception if applicable');
        if (body.is_bonus_encounter && !body.exception_reason)
            fail('Explain the bonus encounter');
        const saveLocation = name => query(`INSERT INTO game_locations(game_id,name,pokeapi_area)
        VALUES($1,$2,$3)
        ON CONFLICT(game_id,name) DO UPDATE SET pokeapi_area=EXCLUDED.pokeapi_area
        WHERE game_locations.pokeapi_area=EXCLUDED.pokeapi_area
        RETURNING id`, [runRecord.game_id, name, location.name]);
        // Distinct PokéAPI locations can have the same English name within a game.
        const [namedLocation] = await saveLocation(locationName(location));
        const loc = namedLocation ?? (await saveLocation(location.name))[0];
        const p = body.pokemon ? await pokemon(body.pokemon, query) : null;
        if (body.result === 'caught' && !p)
            fail('Caught Pokémon required');
        if (p) {
            await query('INSERT INTO game_pokemon VALUES($1,$2) ON CONFLICT DO NOTHING', [runRecord.game_id, p.id]);
        }
        return (await query(`INSERT INTO encounters(playthrough_id,pokemon_id,current_pokemon_id,location_id,nickname,result,status,encounter_level,current_level,is_shiny,is_bonus_encounter,exception_reason,notes,encountered_at)
        VALUES($1,$2,$2,$3,$4,$5,$6,$7,$7,$8,$9,$10,$11,now())
        RETURNING *`, [params.id, p?.id || null, loc.id, body.nickname || null, body.result || 'pending', body.result === 'caught' ? 'boxed' : null, body.level || null, !!body.is_shiny, !!body.is_bonus_encounter, body.exception_reason || null, body.notes || null]))[0];
    });
});
