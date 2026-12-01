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
    <button className="back" onClick={() => setSelected(undefined)}>← Repair cases</button>
    <div className="case-heading"><div><small>Mechanic dashboard</small><h1>{selected.title}</h1></div>
    <div className="case-actions">
    <button onClick={() => setEditing(true)}>Revise proposal</button>
    <CustomerLink key={selected._id} caseId={selected._id} />
    </div></div>
    <div className="case-layout"><section className="proposals"><h2>Proposal history</h2>
    {selected.revisions.slice().reverse().map(r => <details key={r.number} open={r.number === selected.revisions.length}>
      <summary>Revision {r.number} <strong>{money(r.totalCents)}</strong></summary>
      <small>{new Date(r.createdAt).toLocaleString()}</small>
      <p>{r.problem}</p>
      <ul className="line-items">{r.items.map(i => {
        const decision = selected.decisions?.find(d => d.revision === r.number && d.itemId === i.itemId)
        return <li key={i.itemId}><div className="item-price"><b>{i.description}</b><strong>{money(i.priceCents)}</strong></div>
        <ItemDecision decision={decision} />
        {r.number === selected.revisions.length && decision?.status === 'Approved' &&
          <WorkAction caseId={selected._id} decision={decision} onSaved={updateCase} />}
      </li>})}</ul>
    </details>)}</section>
    <aside><CasePhotos repair={selected} onSaved={updateCase} /></aside></div>
  </article>
  return <article><div className="case-heading"><div><small>Mechanic dashboard</small><h1>Repair cases</h1></div>
    <button onClick={() => setEditing(true)}>New repair case</button></div>
    {cases.length === 0 && <p>No repair cases yet.</p>}
    <ul className="case-list">{cases.map(c => <li key={c._id}><button className="switch" onClick={() => setSelected(c)}><span><b>{c.title}</b><small>Revision {c.revisions.length}</small></span><strong>{money(c.revisions[c.revisions.length - 1].totalCents)} ›</strong></button></li>)}</ul>
  </article>
}
