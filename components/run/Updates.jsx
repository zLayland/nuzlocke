import Form from '../Form';
import Posts from '../Posts';
import { field, opts } from '../../lib/client';
export default function Updates({ run, owner, mutate, rpath, me }) {
    return (<>
        {owner && <section className="panel">
            <h2>Share update</h2>
            <Form fields={[field('body', { area: true, required: true }), field('type', { options: opts('update|encounter|battle|badge|memorial') })]} onSave={x => mutate(rpath + '/posts', x)} label="Publish" />
        </section>}
        <Posts posts={run.posts} me={me} mutate={mutate} />
    </>);
}
