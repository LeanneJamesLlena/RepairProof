import { useState, type FormEvent } from 'react'
import { casesRequest, money, type RepairCase } from '../api/cases'

const blank = () => ({ itemId: crypto.randomUUID().toString(), description: '', price: '' })

export function ProposalForm({ repair, onSave, onCancel }: {
  repair?: RepairCase; onSave: (repair: RepairCase) => void; onCancel: () => void
}) {
  const latest = repair?.revisions.at(-1)
  const [rows, setRows] = useState(() => latest?.items.map(i => ({ ...i, price: (i.priceCents / 100).toFixed(2) })) ?? [blank()])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function update(id: string, field: 'description' | 'price', value: string) {
    setRows(rows.map(row => row.itemId === id ? { ...row, [field]: value } : row))
  }
  const items = rows.map(({ itemId, description, price }) => ({ itemId, description, priceCents: Math.round(Number(price) * 100) }))
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      onSave(await casesRequest<RepairCase>(repair ? '/' + repair._id + '/revisions' : '', {
        ...(latest ? { baseRevision: latest.number } : { title: fields.get('title') }),
        problem: fields.get('problem'), items,
      }))
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save proposal.') }
    finally { setBusy(false) }
  }
  return <form className="proposal-editor" onSubmit={submit}>
    <h2>{repair ? 'Revise proposal' : 'New repair case'}</h2>
    {!repair && <label>Case title<input name="title" required maxLength={120} /></label>}
    <label>Problem description<textarea name="problem" required maxLength={4000} defaultValue={latest?.problem} /></label>
    {rows.map((row, i) => <fieldset key={row.itemId}><legend>Repair item {i + 1}</legend>
      <label>Description<input value={row.description} maxLength={500} required onChange={e => update(row.itemId, 'description', e.target.value)} /></label>
      <label>Price (€)<input type="number" step=".01" min="0" max="9999999.99" required value={row.price} onChange={e => update(row.itemId, 'price', e.target.value)} /></label>
      {rows.length > 1 && <button type="button" className="switch" onClick={() => setRows(rows.filter(r => r.itemId !== row.itemId))}>Remove item {i + 1}</button>}
    </fieldset>)}
    <button type="button" disabled={rows.length >= 100} onClick={() => setRows([...rows, blank()])}>Add repair item</button>
    <strong>Total {money(items.reduce((sum, i) => sum + i.priceCents, 0))}</strong>
    {error && <p role="alert">{error}</p>}
    <div className="form-actions"><button disabled={busy}>{busy ? 'Saving…' : 'Save proposal'}</button>
    <button type="button" className="switch" disabled={busy} onClick={onCancel}>Cancel</button></div>
  </form>
}
