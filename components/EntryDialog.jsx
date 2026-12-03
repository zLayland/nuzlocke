import { useEffect, useId, useRef, useState } from 'react';

export default function EntryDialog({ title, onDismiss, mutate, children }) {
    const dialog = useRef(null);
    const heading = useId();
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const element = dialog.current;
        element.showModal();
        return () => element.close();
    }, []);

    async function save(path, values) {
        setError('');
        setSaving(true);
        try {
            if (await mutate(path, values, setError))
                onDismiss();
        }
        finally {
            setSaving(false);
        }
    }

    return <dialog ref={dialog} aria-labelledby={heading}
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl rounded-xl border border-slate-600 bg-slate-800 p-5 text-slate-100 backdrop:bg-slate-950/80"
        onCancel={event => {
            event.preventDefault();
            if (!saving)
                onDismiss();
        }}>
        <div className="mb-4 flex items-center justify-between gap-3">
            <h2 id={heading}>{title}</h2>
            <button type="button" disabled={saving} className="!bg-slate-700" onClick={onDismiss}>Close</button>
        </div>
        {error && <p role="alert" className="mb-3 text-sm text-rose-300">{error}</p>}
        {children(save)}
    </dialog>;
}
