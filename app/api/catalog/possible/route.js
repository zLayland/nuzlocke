import { poke, slug, encounterAreas } from '@/lib/poke';
import { endpoint, getRun } from '@/lib/http';

export const GET = endpoint(async ({ user, search }) => {
    const runRecord = await getRun(user, search.get('run'));
    if (search.has('location')) {
        const location = await poke('location/' + slug(search.get('location')));
        const areas = await encounterAreas(location, runRecord.pokeapi_version);
        const pokemon = new Map();
        for (const area of areas) {
            for (const { name, pokemonId, ...details } of area.encounters) {
                if (!pokemon.has(name)) {
                    const img = pokemonId
                        ? `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemonId}.png`
                        : null;
                    pokemon.set(name, { name, img, areas: [] });
                }
                pokemon.get(name).areas.push({ id: area.id, ...details });
            }
        }
        return [...pokemon.values()].sort((a, b) => a.name.localeCompare(b.name));
    }
    const area = await poke('location-area/' + slug(search.get('area')));
    return area.pokemon_encounters.flatMap(p => p.version_details.filter(v => v.version.name === runRecord.pokeapi_version).map(v => ({ name: p.pokemon.name, max_chance: v.max_chance, details: v.encounter_details })));
});
