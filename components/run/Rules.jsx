import Form from '../Form';
import { field, opts } from '../../lib/client';
export default function Rules({ run, owner, mutate, rpath, setError }) {
    return (<section className="panel">
        <h2>Ruleset</h2>
        {owner ? <Form initial={{ ...run.rules, custom: JSON.stringify(run.rules.custom_rules) }} fields={[...opts('dupes_clause|shiny_clause|level_cap|healing_items|set_mode|permadeath|one_encounter_per_location').map(key => field(key, { check: true })), field('custom', { label: 'Custom rules (JSON)', area: true })]} onSave={x => {
            try {
                return mutate(rpath + '/rules', { ...x, custom_rules: JSON.parse(x.custom || '{}') });
            }
            catch (e) {
                setError('Custom rules must be valid JSON');
            }
        }} /> : <pre className="whitespace-pre-wrap">
            {JSON.stringify(run.rules, null, 2)}
        </pre>}
    </section>);
}
