import { q } from './db';
export async function poke(path) {
    const r = await fetch('https://pokeapi.co/api/v2/' + path.replace(/^\//, ''), { next: { revalidate: 86400 }, signal: AbortSignal.timeout(15000) });
    if (!r.ok)
        throw Object.assign(new Error('PokéAPI could not load ' + path), { status: r.status === 404 ? 404 : 502 });
    return r.json();
}
export const slug = s => {
    if (!s || !/^[a-z0-9-]+$/.test(String(s)))
        throw Object.assign(new Error('Invalid PokéAPI identifier'), { status: 400 });
    return s;
};
export async function pokemon(name, query = q) {
    const p = await poke('pokemon/' + slug(name));
    const types = p.types.sort((a, b) => a.slot - b.slot).map(x => x.type.name);
    const species = Number(p.species.url.split('/').filter(Boolean).pop());
    const [row] = await query(`INSERT INTO pokemon(pokedex_number,name,form,primary_type,secondary_type,img,pokeapi_id)
        VALUES($1,$2,$3,$4,$5,$6,$7)
        ON CONFLICT(pokedex_number,form)
        DO UPDATE SET name=EXCLUDED.name,primary_type=EXCLUDED.primary_type,secondary_type=EXCLUDED.secondary_type,img=EXCLUDED.img,pokeapi_id=EXCLUDED.pokeapi_id
        RETURNING *`, [species, p.name, p.is_default ? 'default' : p.name, types[0], types[1] || null, p.sprites.front_default, p.id]);
    return row;
}
export const locationName = location => location.names.find(name => name.language.name === 'en')?.name ?? location.name;

export async function encounterAreas(location, version) {
    const areas = await Promise.all(location.areas.map(area => poke('location-area/' + area.name)));
    return areas.map(area => ({
        id: area.name,
        encounters: area.pokemon_encounters.flatMap(p => p.version_details
            .filter(detail => detail.version.name === version)
            .map(detail => ({
                name: p.pokemon.name,
                pokemonId: p.pokemon.url.match(/\/pokemon\/(\d+)\/?$/)?.[1],
                max_chance: detail.max_chance,
                details: detail.encounter_details
            })))
    }));
}

export async function encounterLocations(region, version) {
    const r = await poke('region/' + slug(region));
    const available = [];
    for (let i = 0; i < r.locations.length; i += 12) {
        const batch = await Promise.all(r.locations.slice(i, i + 12).map(async entry => {
            const location = await poke('location/' + entry.name);
            const areas = await encounterAreas(location, version);
            if (!areas.some(area => area.encounters.length))
                return null;
            return { id: location.name, name: locationName(location), areas: areas.map(area => area.id) };
        }));
        available.push(...batch.filter(Boolean));
    }
    return available;
}
