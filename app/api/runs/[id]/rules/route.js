import { q } from '@/lib/db';
import { endpoint, getRun } from '@/lib/http';

export const POST = endpoint(async ({ user, params, body }) => {
    await getRun(user, params.id, true);
    const rules = ['dupes_clause', 'shiny_clause', 'level_cap', 'healing_items', 'set_mode', 'permadeath', 'one_encounter_per_location'];
    return (await q(`UPDATE rulesets SET ${rules.map((k, i) => `${k}=$${i + 2}`).join(',')},custom_rules=$9
        WHERE playthrough_id=$1
        RETURNING *`, [
        params.id,
        ...rules.map(k => !!body[k]),
        JSON.stringify(body.custom_rules || {})
    ]))[0];
});
