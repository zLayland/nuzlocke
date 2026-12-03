'use client';
import { pretty, field, opts } from '../lib/client';
import Form from './Form';
export default function PokemonCard({ e, owner, mutate, run }) {
    return <article className="panel">
        <PokemonSummary e={e} />
        {owner && <details>
            <summary className="cursor-pointer">Edit encounter</summary>
            <EncounterEditor e={e} run={run} mutate={mutate} />
        </details>}
    </article>;
}

export function PokemonSummary({ e }) {
    const name = pretty(e.pokemon);
    const details = [e.nickname && name, [e.primary_type, e.secondary_type].filter(Boolean).map(pretty).join(' / '),
        e.current_level && 'Lv. ' + e.current_level].filter(Boolean);
    const status = [pretty(e.result), pretty(e.status)].filter(Boolean);
    return <span className="flex items-center gap-3">
        {e.img && <img className="h-14 w-14 shrink-0 object-contain" src={e.img} alt="" width="56" height="56" />}
        <span className="min-w-0 space-y-1">
            <span className="block break-words font-semibold">{e.nickname || name || pretty(e.location)}</span>
            {details.length > 0 && <span className="muted block">{details.join(' - ')}</span>}
            <span className="muted block">{[name && pretty(e.location), ...status].filter(Boolean).join(' - ')}</span>
        </span>
    </span>;
}

export function EncounterEditor({ e, mutate, run }) {
    return <Form label="Save changes" initial={{ ...e, level: e.current_level, status: e.status || 'boxed' }} fields={[
        field('nickname'),
        field('result', { options: opts('pending|caught|fled|knocked_out|skipped') }),
        field('status', { options: opts(e.status === 'party' ? 'party|boxed|fainted|released' : 'boxed|fainted|released') }),
        field('level', { type: 'number', min: 1, max: 100 }),
        field('evolution', { label: 'Evolution', optional: true }),
        field('cause', { optional: true }),
        field('memorial', { area: true, optional: true }),
        field('notes', { area: true, optional: true })
    ]} onSave={x => mutate(`runs/${run}/pokemon/${e.id}`, x)} />
}
