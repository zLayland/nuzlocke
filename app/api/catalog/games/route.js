import { poke } from '@/lib/poke';
import { endpoint } from '@/lib/http';

export const GET = endpoint(async () => {
    return (await poke('version?limit=1000')).results;
});
