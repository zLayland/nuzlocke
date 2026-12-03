'use client';
import { useEffect, useState } from 'react';
import { api, pretty, field, opts } from '../lib/client';
import Form from '../components/Form';
import Posts from '../components/Posts';
import Overview from '../components/run/Overview';
import Encounters from '../components/run/Encounters';
import Team from '../components/run/Team';
import FutureEncounters from '../components/run/FutureEncounters';
import Battles from '../components/run/Battles';
import Badges from '../components/run/Badges';
import Graveyard from '../components/run/Graveyard';
import Rules from '../components/run/Rules';
import Updates from '../components/run/Updates';
export default function Page() {
    const [me, setMe] = useState(null);
    const [tab, setTab] = useState('Home');
    const [sub, setSub] = useState('Overview');
    const [runs, setRuns] = useState([]);
    const [feed, setFeed] = useState([]);
    const [users, setUsers] = useState([]);
    const [games, setGames] = useState([]);
    const [run, setRun] = useState(null);
    const [error, setError] = useState('');
    const [register, setRegister] = useState(false);
    const load = async () => {
        const [m, r, f, u] = await Promise.all([
            api('auth/me'),
            api('runs' + (tab === 'Current run' ? '?mine=true' : '')),
            api('feed?following=' + (tab === 'Following')),
            api('users')
        ]);
        setMe(m);
        setRuns(r);
        setFeed(f);
        setUsers(u);
    };
    useEffect(() => {
        load().catch(e => setError(e.message));
    }, [tab]);
    useEffect(() => {
        api('catalog/games').then(g => setGames(g.map(x => x.name))).catch(e => setError(e.message));
    }, []);
    const open = async (id) => {
        try {
            setError('');
            setRun(await api('runs/' + id));
            setSub('Overview');
        }
        catch (e) {
            setError(e.message);
        }
    };
    const mutate = async (path, x, onError = setError) => {
        try {
            setError('');
            const result = await api(path, x);
            await load();
            if (path === 'runs' && result.id) {
                setTab('Current run');
                await open(result.id);
            }
            else if (run && !path.startsWith('auth/'))
                setRun(await api('runs/' + run.id));
            if (path.startsWith('auth/'))
                setRun(null);
            return result;
        }
        catch (e) {
            onError(e.message);
        }
    };
    const owner = me && run?.user_id === me.id;
    const rpath = run ? 'runs/' + run.id : '';
    return <main className="max-w-6xl mx-auto p-4 md:p-8 space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
                <h1 className="text-3xl font-bold">Nuzlocke Log</h1>
            </div>
            {me ? <div>@
                {me.username}
                <button className="m-3 h-10" onClick={() => mutate('auth/logout', {})}>Sign out</button>
            </div> : <span className="muted">Guest mode</span>}
        </header>
        <nav className="tabs">
            {['Home', 'Following', 'Current run'].map(t => <button className={tab === t ? '' : '!bg-slate-800'} key={t} onClick={() => {
                setTab(t);
                setRun(null);
            }}>{t}
            </button>)}
        </nav>
        {error && <div role="alert" className="p-3 bg-red-950 border border-red-700 rounded">
            {error}
            <button onClick={() => setError('')}>Dismiss</button>
        </div>}
        {!me && <details className="panel">
            <summary>
                {register ? 'Create account' : 'Sign in'} to track runs and comment
            </summary>
            <Form fields={[
                ...(register ? [field('username', { required: true })] : []),
                field('email', { type: 'email', required: true }),
                field('password', { type: 'password', required: true })
            ]} label={register ? 'Register' : 'Sign in'} onSave={x => mutate('auth/' + (register ? 'register' : 'login'), x)} />
            <button onClick={() => setRegister(!register)}>
                {register ? 'Already registered?' : 'Create account'}
            </button>
        </details>}
        {!run && <>
            {tab === 'Current run' && me && <section className="panel">
                <h2>Start a run</h2>
                {games.length ? <Form fields={[
                    field('name', { required: true }),
                    field('version', { options: games }),
                    field('visibility', { options: opts('public|followers_only|private') }),
                    field('description', { area: true })
                ]} onSave={x => mutate('runs', x)} label="Create run" /> : <p>Loading game catalog…</p>}
            </section>}
            {tab !== 'Following' && <section className="space-y-3">
                <h2>
                    {tab === 'Current run' ? 'My current & past runs' : 'Explore runs'}
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {runs.map(r => <button key={r.id} className="!bg-slate-800 text-left border border-slate-700 p-4" onClick={() => open(r.id)}>
                        <h3>{r.name}
                        </h3>
                        <p className="muted">
                            {pretty(r.title)} - @
                            {r.username}
                        </p>
                        <p className="text-teal-300">
                            {pretty(r.run_status)}
                        </p>
                    </button>)}
                </div>
                {!runs.length && <p className="muted">No runs yet.</p>}
            </section>}
            {tab === 'Following' && <section className="panel">
                <h2>Find trainers</h2>
                {users.map(u => <div className="flex justify-between items-center" key={u.id}>
                    <span>@
                        {u.username}
                    </span>
                    {me && <button onClick={() => mutate('follow/' + u.id, { follow: !u.following })}>
                        {u.following ? 'Unfollow' : 'Follow'}
                    </button>}
                </div>)}
            </section>}
            {tab !== 'Current run' && <section>
                <h2 className="mb-3">
                    {tab === 'Following' ? 'Following feed' : 'Community updates'}
                </h2>
                <Posts posts={feed} me={me} mutate={mutate} open={open} />
            </section>}
        </>}
        {run && <>
            <button onClick={() => setRun(null)}>← Back to runs</button>
            <section className="panel">
                <h2>{run.name}
                </h2>
                <p className="muted">
                    {pretty(run.title)} -
                    {pretty(run.run_status)} -
                    {pretty(run.visibility)}
                </p>
                <p>{run.description}
                </p>
                <div className="grid grid-cols-3 gap-2 text-center">
                    {[['Party', run.encounters.filter(e => e.status === 'party').length], ['Badges', run.badges.length], ['Fainted', run.graveyard.length]].map(([k, v]) => <div key={k} className="bg-slate-900 rounded p-3">
                        <strong className="text-2xl">{v}
                        </strong>
                        <p className="muted">{k}
                        </p>
                    </div>)}
                </div>
            </section>
            <nav className="tabs">
                {['Overview', 'Encounters', 'Team', 'Future encounters', 'Battles', 'Badges', 'Graveyard', 'Rules', 'Updates'].map(s => <button className={sub === s ? '' : '!bg-slate-800'} key={s} onClick={() => setSub(s)}>{s}
                </button>)}
            </nav>
            {sub === 'Overview' && <Overview run={run} owner={owner} mutate={mutate} rpath={rpath} />}
            {sub === 'Encounters' && <Encounters key={run.id} run={run} owner={owner} mutate={mutate} rpath={rpath} />}
            {sub === 'Team' && <Team key={run.id} run={run} owner={owner} mutate={mutate} />}
            {sub === 'Future encounters' && <FutureEncounters key={run.id} run={run} />}
            {sub === 'Battles' && <Battles key={run.id} run={run} owner={owner} mutate={mutate} rpath={rpath} />}
            {sub === 'Badges' && <Badges key={run.id} run={run} owner={owner} mutate={mutate} rpath={rpath} />}
            {sub === 'Graveyard' && <Graveyard run={run} />}
            {sub === 'Rules' && <Rules run={run} owner={owner} mutate={mutate} rpath={rpath} setError={setError} />}
            {sub === 'Updates' && <Updates run={run} owner={owner} mutate={mutate} rpath={rpath} me={me} />}
        </>}
        <footer className="muted border-t border-slate-800 pt-4">Pokémon data from PokéAPI - Unofficial fan project</footer>
    </main>;
}
