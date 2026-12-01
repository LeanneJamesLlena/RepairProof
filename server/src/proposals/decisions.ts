interface Item { itemId: string; description: string; priceCents: number }
interface RecordedDecision { revision: number; itemId: string; status: string; decidedAt: Date }
interface Proposal {
  revisions: { number: number; items: Item[] }[]
  workHistory?: { itemId: string; approvalRevision: number; revision: number; changedAt: Date; status: string }[]
  decisions?: RecordedDecision[]
}

// Project the original decision onto consecutive, unchanged versions of the same item.
// Only actual customer submissions are stored in MongoDB.
export function withDecisionHistory<T extends Proposal>(proposal: T) {
  const { decisions: submissions, ...rest } = proposal
  const decisions = []
  const recorded = new Map((submissions ?? []).map(d => [d.revision + ":" + d.itemId, d]))
  let previous = new Map<string, { item: Item; decision: RecordedDecision }>()
  for (const revision of proposal.revisions) {
    const current = new Map<string, { item: Item; decision: RecordedDecision }>()
    for (const item of revision.items) {
      let decision = recorded.get(revision.number + ":" + item.itemId)
      const prior = previous.get(item.itemId)
      if (!decision && prior?.item.description === item.description && prior.item.priceCents === item.priceCents) {
        decision = prior.decision
      }
      if (decision) {
        current.set(item.itemId, { item, decision })
        const progress = (proposal.workHistory ?? []).filter(event => event.itemId === item.itemId &&
          event.approvalRevision === decision.revision && event.revision <= revision.number)
        decisions.push({ ...decision, progress, revision: revision.number, sourceRevision: decision.revision })
      }
    }
    previous = current
  }
  return { ...rest, decisions }
}
