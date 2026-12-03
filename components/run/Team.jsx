import { useState } from 'react';
import PokemonCard from '../PokemonCard';
import { pretty } from '../../lib/client';

const slots = [1, 2, 3, 4, 5, 6];
const nameOf = pokemon => pokemon.nickname || pretty(pokemon.pokemon) || 'Unknown Pokémon';

function PartyPokemon({ pokemon }) {
    return <>
        {pokemon.img && <img className="mx-auto h-14 w-14 object-contain sm:h-16 sm:w-16"
            src={pokemon.img} alt="" width="64" height="64" />}
        <span className="block break-words font-semibold">{nameOf(pokemon)}</span>
        {pokemon.current_level && <span className="muted">Lv. {pokemon.current_level}</span>}
    </>;
}

export default function Team({ run, owner, mutate }) {
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [saving, setSaving] = useState(false);
    const party = new Map(run.encounters.filter(e => e.status === 'party').map(e => [e.party_slot, e]));
    const available = run.encounters.filter(e => e.result === 'caught' && e.status !== 'fainted');
    const storage = available.filter(e => e.status !== 'party');
    const occupant = party.get(selectedSlot);

    async function saveSlot(encounterId) {
        setSaving(true);
        try {
            const result = await mutate('runs/' + run.id + '/party', { slot: selectedSlot, encounterId });
            if (result)
                setSelectedSlot(null);
        }
        finally {
            setSaving(false);
        }
    }

    return <>
        <section className="panel" aria-labelledby="party-heading">
            <div className="flex items-center justify-between gap-3">
                <h2 id="party-heading">Party</h2>
                <span className="muted">{party.size} / 6</span>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {slots.map(slot => {
                    const pokemon = party.get(slot);
                    const tile = pokemon ? <PartyPokemon pokemon={pokemon} /> : <span className="muted">Empty slot</span>;
                    const tileStyle = 'flex min-h-28 min-w-0 flex-col items-center justify-center rounded-lg border border-slate-600 p-2 text-center';
                    return owner ? <button key={slot} type="button" disabled={saving}
                        aria-label={`Slot ${slot}: ${pokemon ? nameOf(pokemon) : 'Empty'}`}
                        aria-pressed={selectedSlot === slot} aria-controls="party-picker"
                        className={tileStyle + (selectedSlot === slot ? ' !bg-teal-900 ring-2 ring-teal-400' : ' !bg-slate-900 hover:!bg-slate-700')}
                        onClick={() => setSelectedSlot(selectedSlot === slot ? null : slot)}>
                        {tile}
                    </button> : <div key={slot} className={tileStyle + ' bg-slate-900'}>{tile}</div>;
                })}
            </div>
            {owner && selectedSlot !== null && <div id="party-picker" className="space-y-3 border-t border-slate-700 pt-3" aria-busy={saving}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3>Choose Pokémon for slot {selectedSlot}</h3>
                    <div className="flex gap-2">
                        {occupant && <button type="button" disabled={saving} className="!bg-slate-700" onClick={() => saveSlot(null)}>Box Pokémon</button>}
                        <button type="button" disabled={saving} className="!bg-slate-700" onClick={() => setSelectedSlot(null)}>Cancel</button>
                    </div>
                </div>
                {available.length ? <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
                    {available.map(pokemon => <button type="button" key={pokemon.id}
                        className="min-w-0 border border-slate-700 !bg-slate-900 hover:!bg-slate-700"
                        disabled={saving || pokemon.id === occupant?.id} onClick={() => saveSlot(pokemon.id)}>
                        <PartyPokemon pokemon={pokemon} />
                        {pokemon.party_slot && <span className="muted block">Slot {pokemon.party_slot}</span>}
                    </button>)}
                </div> : <p className="muted">No caught Pokémon are available.</p>}
            </div>}
        </section>
        {storage.length > 0 && <details className="panel">
            <summary className="cursor-pointer font-semibold">Stored Pokémon ({storage.length})</summary>
            <div className="grid gap-3 md:grid-cols-2">
                {storage.map(pokemon => <PokemonCard key={pokemon.id} e={pokemon} owner={owner} mutate={mutate} run={run.id} />)}
            </div>
        </details>}
    </>;
}
