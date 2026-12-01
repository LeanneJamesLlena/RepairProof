import { Cases } from "./pages/Cases"
import { useEffect, useState, type FormEvent } from 'react'
import './App.css'

export default function App() {
  const [register, setRegister] = useState(false)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const action = register ? 'Create account' : 'Sign in'

  useEffect(() => {
    const token = sessionStorage.getItem('mechanicToken')
    if (!token) return
    const controller = new AbortController()
    async function restore() {
      try {
        const response = await fetch('/api/auth/me', {
          headers: { Authorization: 'Bearer ' + token }, signal: controller.signal,
        })
        if (response.ok) setEmail((await response.json()).email)
        else if (response.status === 401) sessionStorage.removeItem('mechanicToken')
      } catch {
        if (!controller.signal.aborted) setError('Could not reconnect to your account.')
      }
    }
    void restore()
    return () => controller.abort()
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const result = await fetch('/api/auth/' + (register ? 'register' : 'login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fields)),
      })
      const data = await result.json()
      if (!result.ok) throw new Error(data.error)
      const profile = await fetch('/api/auth/me', { headers: { Authorization: 'Bearer ' + data.token } })
      if (!profile.ok) throw new Error('Could not open your mechanic account.')
      sessionStorage.setItem('mechanicToken', data.token)
      setEmail((await profile.json()).email)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Sign-in failed.')
    } finally {
      setBusy(false)
    }
  }

  return <main className={email ? 'workspace' : 'auth'}>
    <header className="app-bar">
      <strong className="brand">RepairProof</strong>
      {email && <div className="account"><span>{email}</span>
        <button className="secondary" onClick={() => { sessionStorage.removeItem('mechanicToken'); setEmail('') }}>Sign out</button>
      </div>}
    </header>
    {email ? <Cases /> : <section>
      <h1>{register ? 'Create mechanic account' : 'Mechanic sign-in'}</h1>
      <form onSubmit={submit}>
        <label>Email<input name="email" type="email" autoComplete="username" required /></label>
        <label>Password<input key={action} name="password" type="password" minLength={8}
          autoComplete={register ? 'new-password' : 'current-password'} required /></label>
        {register && <small>Use at least 8 characters.</small>}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : action}</button>
      </form>
      <button className="switch" disabled={busy} onClick={() => { setRegister(!register); setError('') }}>
        {register ? 'Back to sign-in' : 'Create mechanic account'}
      </button>
    </section>}
  </main>
}
