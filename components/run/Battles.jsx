import { useState } from 'react';
import EntryDialog from '../EntryDialog';
import Form from '../Form';
import { pretty, field, opts } from '../../lib/client';

const outcomeStyle = { won: 'text-emerald-300', lost: 'text-rose-300', fled: 'text-amber-300' };

export default function Battles({ run, owner, mutate, rpath }) {
    const [adding, setAdding] = useState(false);
    return <section className="panel">
        <div className="flex items-center justify-between gap-3">
            <h2>Battles</h2>
            {owner && <button type="button" onClick={() => setAdding(true)}>+ Record battle</button>}
        </div>
        {run.battles.length ? <ul className="divide-y divide-slate-700">
            {run.battles.map(battle => <li key={battle.id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="break-words">{battle.opponent_name}</h3>
                        <p className="muted">{pretty(battle.type)}</p>
                    </div>
                    <span className={outcomeStyle[battle.result]}>{pretty(battle.result)}</span>
                </div>
                {battle.description && <p className="mt-1 whitespace-pre-wrap break-words text-sm">{battle.description}</p>}
            </li>)}
        </ul> : <p className="muted">No battles recorded.</p>}
        {adding && <EntryDialog title="Record battle" mutate={mutate} onDismiss={() => setAdding(false)}>
            {save => <Form fields={[
                field('opponent', { required: true }),
                field('type', { options: opts('rival|trainer|evil_team|elite_four|champion|wild|other') }),
                field('result', { options: opts('won|lost|fled') }),
                field('description', { label: 'Battle notes', area: true, optional: true })
            ]} onSave={values => save(rpath + '/battles', values)} label="Record battle" />}
        </EntryDialog>}
    </section>;
}
