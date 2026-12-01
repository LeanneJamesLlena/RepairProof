import { useState } from 'react'
import { casesRequest } from '../api/cases'

export function CustomerLink({ caseId }: { caseId: string }) {
  const [url, setUrl] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  async function copy() {
    setBusy(true)
    try {
      const { path } = await casesRequest<{ path: string }>('/' + caseId + '/customer-link', {})
      const link = new URL(path, window.location.origin).href
      setUrl(link)
      try {
        await navigator.clipboard.writeText(link)
        setMessage('Link copied.')
      } catch {
        setMessage('Select the link and copy it to share.')
      }
    } catch { setMessage('Could not get the customer link. Please try again.') }
    finally { setBusy(false) }
  }
  return <div><button className="secondary" onClick={copy} disabled={busy}>Copy customer link</button>
    {url && <label>Customer link<input readOnly value={url} onFocus={e => e.currentTarget.select()} /></label>}
    <span role="status">{message}</span>
  </div>
}
