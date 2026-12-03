import { useState } from 'react';
import EntryDialog from '../EntryDialog';
import Form from '../Form';
import { field } from '../../lib/client';

export default function Badges({ run, owner, mutate, rpath }) {
    const [adding, setAdding] = useState(false);
    const earnedPresets = new Set(run.badges.filter(badge => badge.preset).map(badge => badge.badge_number));
    const earnedIds = new Set(run.badges.map(badge => badge.badge_id));
    const available = run.badge_catalog.filter(badge => badge.preset
        ? !earnedPresets.has(badge.badge_number) : !earnedIds.has(badge.id));

    return <section className="panel">
        <div className="flex items-center justify-between gap-3">
            <h2>Badges</h2>
            {owner && <button type="button" onClick={() => setAdding(true)}>+ Earn badge</button>}
        </div>
        {run.badges.length ? <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {run.badges.map(badge => {
                const details = [badge.gym_leader, badge.level_cap && 'Level cap ' + badge.level_cap].filter(Boolean);
                return <li key={badge.id} className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900 p-3">
                    <span className="rounded-full bg-amber-400/15 px-3 py-1 text-sm font-semibold text-amber-200">#{badge.badge_number}</span>
                    <div>
                        <h3>{badge.name}</h3>
                        {details.length > 0 && <p className="muted">{details.join(' - ')}</p>}
                    </div>
                </li>;
            })}
        </ul> : <p className="muted">No badges earned.</p>}
        {adding && <EntryDialog title="Earn badge" mutate={mutate} onDismiss={() => setAdding(false)}>
            {save => <BadgeForm available={available} nextNumber={run.next_badge_number} onSave={values => save(rpath + '/badges', values)} />}
        </EntryDialog>}
    </section>;
}

function BadgeForm({ available, nextNumber, onSave }) {
    const [custom, setCustom] = useState(false);
    if (available.length && !custom) {
        return <div className="space-y-3">
            <Form fields={[
                field('badge', {
                    options: available.map(badge => String(badge.id)), required: true, placeholder: 'Choose a badge',
                    optionLabel: id => {
                        const entry = available.find(badge => String(badge.id) === id);
                        return [entry.name, entry.gym_leader, entry.group].filter(Boolean).join(' - ');
                    }
                })
            ]} label="Earn badge" onSave={({ badge }) => {
                const entry = available.find(entry => String(entry.id) === badge);
                return onSave(entry.preset ? { presetNumber: entry.badge_number } : { badgeId: entry.id });
            }} />
            <button type="button" className="!bg-slate-700" onClick={() => setCustom(true)}>Add a custom badge</button>
        </div>;
    }

    return <Form initial={{ number: nextNumber }} fields={[
        field('name', { label: 'Badge name', required: true }),
        field('number', { label: 'Badge number', type: 'number', min: 1, required: true }),
        field('leader', { label: 'Gym leader', optional: true }),
        field('cap', { label: 'Level cap', type: 'number', min: 1, max: 100, optional: true })
    ]} label="Earn badge" onSave={onSave} />;
}
