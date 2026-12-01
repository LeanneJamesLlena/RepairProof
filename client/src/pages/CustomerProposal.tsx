import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ItemDecision } from '../components/ItemDecision'
import { money, type Decision, type DecisionStatus, type RepairCase, type Revision } from '../api/cases'

function Breakdown({ revision, decisions, onDecide, busy }: {
  revision: Revision; decisions?: Decision[]; busy?: boolean
  onDecide?: (itemId: string, status: DecisionStatus) => void
}) {
  return <div>
    <p><time dateTime={revision.createdAt}>{new Date(revision.createdAt).toLocaleString()}</time></p>
    <p>{revision.problem}</p>
    <ul className="decision-items">{revision.items.map(item => {
      const decision = decisions?.find(d => d.revision === revision.number && d.itemId === item.itemId)
      return <li key={item.itemId}>
      <div className="item-price"><span>{item.description}</span><strong>{money(item.priceCents)}</strong></div>
      <ItemDecision decision={decision} />
      {onDecide && !decision && <div className="decision-actions">
        <button disabled={busy} onClick={() => onDecide(item.itemId, 'Approved')}>Approve</button>
        <button className="switch" disabled={busy} onClick={() => onDecide(item.itemId, 'Declined')}>Decline</button>
      </div>}
    </li>})}</ul>
    <p><strong>Total {money(revision.totalCents)}</strong></p>
  </div>
}

export function CustomerProposal() {
  const { token } = useParams()
  const path = '/api/customer/' + encodeURIComponent(token ?? '')
  const [proposal, setProposal] = useState<Pick<RepairCase, 'title' | 'revisions' | 'photos' | 'decisions'>>()
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      const response = await fetch(path, { signal: controller.signal })
      if (!response.ok) throw new Error(response.status === 404 ? 'Proposal not found. Check the link with your mechanic.' : 'Could not load proposal. Refresh to retry.')
      setProposal(await response.json())
    }
    load().catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : 'Could not load proposal.') })
    return () => controller.abort()
  }, [path])
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  async function decide(itemId: string, status: DecisionStatus) {
    if (!latest || !window.confirm(status === 'Approved' ? 'Confirm approval of this repair item?' : 'Confirm declining this repair item?')) return
    setBusy(true)
    setFeedback('')
    try {
      const response = await fetch(path + '/decisions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revision: latest.number, itemId, status }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setProposal(data)
    } catch (e) { setFeedback(e instanceof Error ? e.message : 'Could not save your decision.') }
    finally { setBusy(false) }
  }
  const latest = proposal?.revisions.at(-1)
  return <main className="customer"><header>RepairProof</header>
    {error ? <p role="alert">{error}</p> : proposal && latest ? <article><section>
      <h1>{proposal.title}</h1>
      <h2>Latest proposal · Revision {latest.number}</h2>
      <Breakdown revision={latest} decisions={proposal.decisions} busy={busy} onDecide={decide} />
      {feedback && <p role="alert">{feedback}</p>}
    </section>
    {!!proposal.photos?.length && <section><h2>Case photos</h2><div className="case-photos">
      {proposal.photos.map((key, i) => <a key={key} href={path + '/photos/' + key} target="_blank" rel="noreferrer">
        <img src={path + '/photos/' + key} alt={'Case photo ' + (i + 1)} />
      </a>)}
    </div></section>}
    {latest.number > 1 && <section><h2>Earlier revisions</h2>{proposal.revisions.slice(0, -1).reverse().map(r =>
      <details key={r.number}><summary>Revision {r.number} · {new Date(r.createdAt).toLocaleDateString()} · {money(r.totalCents)}</summary>
        <Breakdown revision={r} decisions={proposal.decisions} /></details>)}</section>}
    </article> : <p role="status">Loading proposal…</p>}
  </main>
}
