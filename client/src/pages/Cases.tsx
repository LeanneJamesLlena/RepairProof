import { useEffect, useState } from 'react'
import { casesRequest, money, type RepairCase } from '../api/cases'
import { ProposalForm } from '../components/ProposalForm'

import { WorkAction } from '../components/WorkAction'
import { ItemDecision } from '../components/ItemDecision'
import { CustomerLink } from '../components/CustomerLink'
import { CasePhotos } from '../components/CasePhotos'

export function Cases() {
  const [cases, setCases] = useState<RepairCase[]>([])
  const [selected, setSelected] = useState<RepairCase>()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    casesRequest<RepairCase[]>().then(data => { if (active) setCases(data) })
      .catch(() => { if (active) setError('Could not load repair cases. Refresh to retry.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  function updateCase(saved: RepairCase) {
    setCases(previous => previous.map(c => c._id === saved._id ? saved : c))
    setSelected(current => current?._id === saved._id ? saved : current)
  }
  if (loading) return <p>Loading repair cases…</p>
  if (error) return <p role="alert">{error}</p>
  if (editing) return <ProposalForm repair={selected} onCancel={() => setEditing(false)} onSave={saved => {
    setCases([saved, ...cases.filter(c => c._id !== saved._id)])
    setSelected(saved)
    setEditing(false)
  }} />
  if (selected) return <article>
    <button className="switch" onClick={() => setSelected(undefined)}>Back to repair cases</button>
    <h2>{selected.title}</h2>
    <button onClick={() => setEditing(true)}>Revise proposal</button>
    <CustomerLink key={selected._id} caseId={selected._id} />
    <CasePhotos repair={selected} onSaved={updateCase} />
    {selected.revisions.slice().reverse().map(r => <details key={r.number} open={r.number === selected.revisions.length}>
      <summary>Revision {r.number} · {money(r.totalCents)}</summary>
      <small>{new Date(r.createdAt).toLocaleString()}</small>
      <p>{r.problem}</p>
      <ul>{r.items.map(i => {
        const decision = selected.decisions?.find(d => d.revision === r.number && d.itemId === i.itemId)
        return <li key={i.itemId}>{i.description} · {money(i.priceCents)}
        <ItemDecision decision={decision} />
        {r.number === selected.revisions.length && decision?.status === 'Approved' &&
          <WorkAction caseId={selected._id} decision={decision} onSaved={updateCase} />}
      </li>})}</ul>
    </details>)}
  </article>
  return <article><h2>Repair cases</h2>
    <button onClick={() => setEditing(true)}>New repair case</button>
    {cases.length === 0 && <p>No repair cases yet.</p>}
    <ul>{cases.map(c => <li key={c._id}><button className="switch" onClick={() => setSelected(c)}>{c.title}</button></li>)}</ul>
  </article>
}
