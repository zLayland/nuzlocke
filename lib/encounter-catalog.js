import { useEffect, useState } from 'react';
import { api } from './client';

function useCatalog(path) {
    const [result, setResult] = useState(null);
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        if (!path)
            return;
        let active = true;
        api(path).then(data => {
            if (active)
                setResult({ path, retryCount, data });
        }).catch(error => {
            if (active)
                setResult({ path, retryCount, error: error.message });
        });
        return () => { active = false; };
    }, [path, retryCount]);

    const current = result?.path === path && result.retryCount === retryCount ? result : null;
    return {
        data: current?.data ?? [],
        error: current?.error,
        loading: Boolean(path && !current),
        retry: () => setRetryCount(count => count + 1)
    };
}

export function useEncounterCatalog(run, enabled = true) {
    const [area, setArea] = useState('');
    const locations = useCatalog(enabled ? 'catalog/areas?version=' + encodeURIComponent(run.pokeapi_version) : null);
    const encounters = useCatalog(enabled && area ? 'catalog/possible?run=' + run.id + '&location=' + encodeURIComponent(area) : null);
    const locationPlaceholder = locations.loading ? 'Loading locations…' :
        locations.data.length ? 'Select a location' : 'No locations available';
    return { area, setArea, locations, encounters, locationPlaceholder };
}
