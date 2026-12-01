import { useState } from 'react'
import { casesRequest, type Decision, type RepairCase } from '../api/cases'

export function WorkAction({ caseId, decision, onSaved }: {
  caseId: string; decision: Decision; onSaved: (repair: RepairCase) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const current = decision.progress?.at(-1)?.status
  if (current === 'Completed') return null
  async function advance() {
    setBusy(true)
    setError('')
    try {
      onSaved(await casesRequest<RepairCase>('/' + caseId + '/work', {
        revision: decision.revision, itemId: decision.itemId,
        status: current === 'In progress' ? 'Completed' : 'In progress',
      }))
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not update work.') }
    finally { setBusy(false) }
  }
  return <div><button disabled={busy} onClick={advance}>{current === 'In progress' ? 'Mark completed' : 'Start work'}</button>
    {error && <p role="alert">{error}</p>}
  </div>
}
