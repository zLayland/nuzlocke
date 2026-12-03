'use client';
import { useState } from 'react';
import { pretty } from '../lib/client';
export default function Form({ fields, initial = {}, onSave, label = 'Save', disabled = false }) {
    const [busy, setBusy] = useState(false);
    const renderField = f => <label key={f.key}>
        {f.label || pretty(f.key)}
        {f.check ? <input className="ml-2 w-auto" name={f.key} type="checkbox" defaultChecked={!!initial[f.key]} /> : f.options ? <select name={f.key} required={f.required} disabled={f.disabled}
            defaultValue={f.onChange ? undefined : initial[f.key] ?? (f.placeholder ? '' : f.options[0])}
            value={f.value} onChange={f.onChange}>
            {f.placeholder && <option value="">{f.placeholder}</option>}
            {f.options.map(o => <option key={o} value={o}>
                {f.optionLabel ? f.optionLabel(o) : pretty(o)}
            </option>)}
        </select> : f.area ? <textarea name={f.key} defaultValue={initial[f.key] ?? ''} /> : <input name={f.key} type={f.type || 'text'} required={f.required} defaultValue={initial[f.key] ?? ''} list={f.list} placeholder={f.placeholder} min={f.min} max={f.max} />}
    </label>;
    const optional = fields.filter(field => field.optional);
    return <form className="space-y-3" onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const data = Object.fromEntries(fd);
        for (const f of fields)
            if (f.check)
                data[f.key] = fd.has(f.key);
        setBusy(true);
        try {
            await onSave(data);
        }
        finally {
            setBusy(false);
        }
    }}>
        <div className="fields">{fields.filter(field => !field.optional).map(renderField)}</div>
        {optional.length > 0 && <details className="rounded-lg border border-slate-700 p-3">
            <summary className="cursor-pointer text-sm font-semibold">Optional details</summary>
            <div className="fields mt-3">{optional.map(renderField)}</div>
        </details>}
        <button disabled={busy || disabled}>
            {busy ? 'Saving…' : label}
        </button>
    </form>;
}
