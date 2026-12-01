import type { Decision } from '../api/cases'

export function ItemDecision({ decision }: { decision?: Decision }) {
  return <div><small>{decision ? <>{decision.status} · <time dateTime={decision.decidedAt}>
    {new Date(decision.decidedAt).toLocaleString()}</time></> : 'Pending'}</small></div>
}
