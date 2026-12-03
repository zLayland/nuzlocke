import { tx } from '@/lib/db';
import { endpoint, fail, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    await getRun(user, params.id, true);
    const { slot, encounterId } = body;
    if (!Number.isInteger(slot) || slot < 1 || slot > 6)
        fail('Choose a party slot from 1 to 6');
    if (encounterId !== null && (!Number.isInteger(encounterId) || encounterId < 1))
        fail('Choose a caught Pokémon');

    return tx(async query => {
        await query('SELECT id FROM playthroughs WHERE id=$1 FOR UPDATE', [params.id]);
        const [occupant] = await query(
            'SELECT id FROM encounters WHERE playthrough_id=$1 AND party_slot=$2', [params.id, slot]
        );
        const [selected] = encounterId === null ? [] : await query(
            'SELECT id, result, status, party_slot FROM encounters WHERE playthrough_id=$1 AND id=$2',
            [params.id, encounterId]
        );
        if (encounterId !== null && (!selected || selected.result !== 'caught' || selected.status === 'fainted'))
            fail('Choose a caught Pokémon that has not fainted');
        if (selected && selected.id === occupant?.id)
            return { slot };

        if (occupant)
            await query("UPDATE encounters SET status='boxed', party_slot=NULL WHERE id=$1", [occupant.id]);
        if (selected)
            await query("UPDATE encounters SET status='party', party_slot=$2 WHERE id=$1", [selected.id, slot]);
        if (occupant && selected?.party_slot)
            await query("UPDATE encounters SET status='party', party_slot=$2 WHERE id=$1", [occupant.id, selected.party_slot]);
        return { slot };
    });
});
