export interface RepairItem { itemId: string; description: string; priceCents: number }
export interface Revision { number: number; createdAt: string; problem: string; items: RepairItem[]; totalCents: number }
export type DecisionStatus = 'Approved' | 'Declined'
export type WorkStatus = 'In progress' | 'Completed'
export interface Decision { progress?: { status: WorkStatus; changedAt: string }[]; sourceRevision?: number; revision: number; itemId: string; status: DecisionStatus; decidedAt: string }
export interface RepairCase { decisions?: Decision[]; _id: string; title: string; revisions: Revision[]; photos?: string[] }
export const money = (cents: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(cents / 100)

export async function casesRequest<T>(path = '', body?: unknown, method = body ? 'POST' : 'GET'): Promise<T> {
  const multipart = body instanceof FormData
  const response = await fetch('/api/cases' + path, {
    method,
    headers: { Authorization: 'Bearer ' + sessionStorage.getItem('mechanicToken'), ...(multipart ? {} : { 'Content-Type': 'application/json' }) },
    body: multipart ? body : body ? JSON.stringify(body) : undefined,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}
