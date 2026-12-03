import { poke, pokemon, slug } from '@/lib/poke';
import { endpoint } from '@/lib/http';

export const GET = endpoint(async ({ search }) => {
    const p = await poke('pokemon/' + slug(search.get('name')));
    return { name: p.name, id: p.id, img: p.sprites.front_default, types: p.types.map(query => query.type.name) };
});
