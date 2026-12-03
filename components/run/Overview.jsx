import Form from '../Form';
import { field, opts } from '../../lib/client';
export default function Overview({ run, owner, mutate, rpath }) {
    return (<section className="panel">
        <h2>Run settings</h2>
        {owner ? <Form initial={run} fields={[
            field('name', { required: true }),
            field('description', { area: true }),
            field('visibility', { options: opts('public|followers_only|private') }),
            field('run_status', { options: opts('in_progress|completed|failed|abandoned') })
        ]} onSave={x => mutate(rpath + '/settings', x)} /> : <p>
            {run.description || 'No description.'}
        </p>}
    </section>);
}
