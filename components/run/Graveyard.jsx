import { pretty } from '../../lib/client';
export default function Graveyard({ run }) {
    return (<section className="space-y-3">
        <h2>In memoriam</h2>
        {run.graveyard.map(g => <article className="panel" key={g.id}>
            {g.img && <img src={g.img} width="80" height="80" alt={g.pokemon} />}
            <h3>
                {g.nickname || pretty(g.pokemon)}
            </h3>
            <p>Lv
                {g.death_level || '?'} -
                {g.cause_of_death}
            </p>
            <p>{g.memorial}
            </p>
        </article>)}
        {!run.graveyard.length && <p>No Pokémon lost.</p>}
    </section>);
}
