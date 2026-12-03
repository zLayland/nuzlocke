import { poke, slug, encounterLocations } from '@/lib/poke';
import { endpoint } from '@/lib/http';

export const GET = endpoint(async ({ search }) => {
    const v = await poke('version/' + slug(search.get('version')));
    const group = await poke('version-group/' + v.version_group.name);
    const locations = await Promise.all(group.regions.map(region => encounterLocations(region.name, v.name)));
    return locations.flat().sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }) || a.id.localeCompare(b.id));
});
