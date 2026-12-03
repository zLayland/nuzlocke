'use client';
import { pretty, field } from '../lib/client';
import Form from './Form';
export default function Posts({ posts, me, mutate, open }) {
    return <div className="space-y-3">
        {!posts.length && <p className="muted">No updates yet.</p>}
        {posts.map(p => <article className="panel" key={p.id}>
            <div className="flex justify-between">
                <strong>@
                    {p.username} -
                    {pretty(p.type)}
                </strong>
                <span className="muted">
                    {new Date(p.created_at).toLocaleDateString()}
                </span>
            </div>
            {open && <button onClick={() => open(p.playthrough_id)}>{p.run_name}
            </button>}
            <p className="whitespace-pre-wrap">{p.body}
            </p>
            {p.comments?.map(c => <p className="text-sm border-l-2 border-slate-600 pl-3" key={c.id}>
                <b>@
                    {c.username}
                </b>
                {c.body}
            </p>)}
            {me && <Form key={'comment' + p.id} fields={[field('body', { label: 'Comment', required: true })]} label="Comment" onSave={x => mutate('comments/' + p.id, x)} />}
        </article>)}
    </div>;
}
