import type { Decision } from '../api/cases'

export function ItemDecision({ decision }: { decision?: Decision }) {
  return <div><small>{decision ? <>{decision.status}{decision.sourceRevision && decision.sourceRevision !== decision.revision
    ? ` (from revision ${decision.sourceRevision})` : ''} · <time dateTime={decision.decidedAt}>
    {new Date(decision.decidedAt).toLocaleString()}</time></> : 'Pending'}</small>
    {decision?.progress?.map(event => <div key={event.status}><small>{event.status} · <time dateTime={event.changedAt}>
      {new Date(event.changedAt).toLocaleString()}</time></small></div>)}
  </div>
}
