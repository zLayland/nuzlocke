import Form from '../Form';
import { EncounterEditor, PokemonSummary } from '../PokemonCard';
import EntryDialog from '../EntryDialog';
import { field, opts } from '../../lib/client';
import { useState } from 'react';
import { useEncounterCatalog } from '../../lib/encounter-catalog';
import EncounterCatalogError from './EncounterCatalogError';

export default function Encounters({ run, owner, mutate, rpath }) {
    const [entry, setEntry] = useState(null);
    const selected = run.encounters.find(encounter => encounter.id === entry);
    const close = () => setEntry(null);

    return <>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {owner && <button type="button"
                className="flex min-h-28 flex-col items-center justify-center gap-1 border border-dashed border-teal-600 !bg-slate-900 text-teal-300 hover:!bg-slate-800"
                onClick={() => setEntry('new')}>
                <span aria-hidden="true" className="text-3xl leading-none">+</span>
                <span>Add encounter</span>
            </button>}
            {run.encounters.map(e => owner ? <button type="button" key={e.id}
                className="panel min-h-28 text-left !bg-slate-800/70 hover:!bg-slate-700"
                onClick={() => setEntry(e.id)}>
                <PokemonSummary e={e} />
            </button> : <article key={e.id} className="panel"><PokemonSummary e={e} /></article>)}
        </div>
        {!owner && !run.encounters.length && <p className="muted">No encounters logged.</p>}
        {owner && entry === 'new' && <EntryDialog title="Add encounter" mutate={mutate} onDismiss={close}>
            {save => <EncounterForm run={run} onSave={values => save(rpath + '/encounters', values)} />}
        </EntryDialog>}
        {owner && selected && <EntryDialog title="Edit encounter" mutate={mutate} onDismiss={close}>
            {save => <EncounterEditor e={selected} run={run.id} mutate={save} />}
        </EntryDialog>}
    </>;
}

function EncounterForm({ run, onSave }) {
    const { area, setArea, locations, encounters, locationPlaceholder } = useEncounterCatalog(run);
    const [pokemon, setPokemon] = useState('');
    const pokemonOptions = [...new Set(encounters.data.map(entry => entry.name))].sort();
    const pokemonPlaceholder = !area ? 'Select a location first' :
        encounters.loading ? 'Loading Pokémon…' :
        pokemonOptions.length ? 'Select a Pokémon' : 'No Pokémon available';

    return <div className="space-y-3">
        <EncounterCatalogError request={locations} />
        <EncounterCatalogError request={encounters} />
        <Form disabled={!area || encounters.loading || Boolean(encounters.error)} fields={[
            field('location', {
                label: 'Location', required: true, options: locations.data.map(location => location.id), value: area,
                optionLabel: id => locations.data.find(location => location.id === id).name,
                placeholder: locationPlaceholder, disabled: !locations.data.length,
                onChange: event => {
                    setArea(event.target.value);
                    setPokemon('');
                }
            }),
            field('pokemon', {
                label: 'Pokémon', options: pokemonOptions, value: pokemon,
                placeholder: pokemonPlaceholder, disabled: !pokemonOptions.length,
                onChange: event => setPokemon(event.target.value)
            }),
            field('nickname', { optional: true }),
            field('level', { type: 'number', min: 1, max: 100, optional: true }),
            field('result', { options: opts('caught|pending|fled|knocked_out|skipped') }),
            field('is_shiny', { check: true, optional: true }),
            field('is_bonus_encounter', { check: true, optional: true }),
            field('exception_reason', { optional: true }),
            field('notes', { area: true, optional: true })
        ]} onSave={onSave} label="Log encounter" />
    </div>;
}
