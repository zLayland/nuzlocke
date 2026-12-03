import { pretty } from '../../lib/client';
import { useEncounterCatalog } from '../../lib/encounter-catalog';
import EncounterCatalogError from './EncounterCatalogError';

export default function FutureEncounters({ run }) {
    const { area, setArea, locations, encounters, locationPlaceholder } = useEncounterCatalog(run);
    const location = locations.data.find(location => location.id === area);
    const used = location && run.encounters.some(encounter =>
        encounter.location_key === location.id || location.areas.includes(encounter.location_key));
    return (<section className="panel">
        <h2>Possible encounters</h2>
        <EncounterCatalogError request={locations} />
        <label>
            Location
            <select value={area} onChange={event => setArea(event.target.value)} disabled={!locations.data.length}>
                <option value="">{locationPlaceholder}</option>
                {locations.data.map(location => <option key={location.id} value={location.id}>{location.name}</option>)}
            </select>
        </label>
        <EncounterCatalogError request={encounters} />
        {encounters.loading && <p role="status">Loading Pokémon…</p>}
        <p className="muted">
            {used ? 'An encounter is already logged here.' : ''}
        </p>
        {encounters.data.map(p => <div key={p.name} className="border-t border-slate-700 pt-2">
            <div className="flex items-center gap-3">
                {p.img && <img src={p.img} alt="" width="64" height="64" loading="lazy" />}
                <strong>{pretty(p.name)}</strong>
            </div>
            {p.areas.map(source => <div key={source.id}>
                {location.areas.length > 1 && <p className="muted">{pretty(source.id)}</p>}
                <p className="muted">Maximum chance:
                    {source.max_chance}%
                </p>
                {source.details.map((d, j) => <p className="text-sm" key={j}>
                    {pretty(d.method.name)} - Lv
                    {d.min_level}–
                    {d.max_level} -
                    {d.chance}%
                    {d.condition_values.map(c => pretty(c.name)).join(', ')}
                </p>)}
            </div>)}
        </div>)}
    </section>);
}
