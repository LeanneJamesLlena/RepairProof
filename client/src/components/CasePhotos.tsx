import { useEffect, useState, type FormEvent } from 'react'
import { casesRequest, type RepairCase } from '../api/cases'

function Photo({ path, index }: { path: string; index: number }) {
  const [url, setUrl] = useState('')
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    let objectUrl = ''
    async function load() {
      const response = await fetch(path, { headers: { Authorization: 'Bearer ' + sessionStorage.getItem('mechanicToken') }, signal: controller.signal })
      if (!response.ok) throw new Error()
      const blob = await response.blob()
      if (!controller.signal.aborted) {
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      }
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => { controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [path])
  if (failed) return <p role="alert">Could not load photo {index}.</p>
  return url && <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={'Case photo ' + index} /></a>
}

export function CasePhotos({ repair, onSaved }: { repair: RepairCase; onSaved: (repair: RepairCase) => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const path = '/' + repair._id + '/photos'
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    setBusy(true)
    setError('')
    try {
      onSaved(await casesRequest<RepairCase>(path, data))
      form.reset()
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Upload failed.') }
    finally { setBusy(false) }
  }
  return <div><h3>Case photos</h3>
    <form onSubmit={submit}><label>Choose a JPEG or PNG (up to 5 MiB)
      <input type="file" name="photo" accept="image/jpeg,image/png" required />
    </label><button disabled={busy}>{busy ? 'Uploading…' : 'Attach photo'}</button></form>
    {error && <p role="alert">{error}</p>}
    <div className="case-photos">{repair.photos?.map((key, index) =>
      <Photo key={key} path={'/api/cases' + path + '/' + key} index={index + 1} />)}</div>
  </div>
}
