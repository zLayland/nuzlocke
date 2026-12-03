import { tx } from '@/lib/db';
import { pokemon } from '@/lib/poke';
import { endpoint, fail, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    await getRun(user, params.id, true);
    return tx(async (query) => {
        await query('SELECT id FROM playthroughs WHERE id=$1 FOR UPDATE', [params.id]);
        const [e] = await query('SELECT * FROM encounters WHERE id=$1 AND playthrough_id=$2 FOR UPDATE', [params.encounterId, params.id]);
        if (!e)
            fail('Encounter not found', 404);
        if (e.status === 'fainted' && body.status !== 'fainted')
            fail('Fainted Pokémon cannot return to the team');
        const p = body.evolution ? await pokemon(body.evolution, query) : null;
        const result = body.result || e.result;
        const status = result === 'caught' ? (body.status || e.status || 'boxed') : null;
        if (result === 'caught' && !p && !e.pokemon_id)
            fail('Pokémon required');
        const [updated] = await query(`UPDATE encounters
        SET pokemon_id=COALESCE(pokemon_id,$2),current_pokemon_id=COALESCE($2,current_pokemon_id),nickname=$3,current_level=$4,status=$5,party_slot=$6,result=$7,notes=$8
        WHERE id=$1
        RETURNING *`, [params.encounterId, p?.id || null, body.nickname || null, body.level || null, status, status === 'party' ? (body.slot ?? e.party_slot) : null, result, body.notes === undefined ? e.notes : body.notes || null]);
        if (status === 'fainted')
            await query(`INSERT INTO graveyard(encounter_id,location_id,death_level,cause_of_death,memorial)
        VALUES($1,$2,$3,$4,$5)
        ON CONFLICT(encounter_id)
        DO UPDATE SET cause_of_death=EXCLUDED.cause_of_death,memorial=EXCLUDED.memorial`, [params.encounterId, e.location_id, body.level || null, body.cause || null, body.memorial || null]);
        return updated;
    });
});
