export default function EncounterCatalogError({ request }) {
    if (!request.error)
        return null;
    return <p role="alert">
        {request.error} <button type="button" onClick={request.retry}>Retry</button>
    </p>;
}
