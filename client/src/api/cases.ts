export interface RepairItem { itemId: string; description: string; priceCents: number }
export interface Revision { number: number; createdAt: string; problem: string; items: RepairItem[]; totalCents: number }
export interface RepairCase { _id: string; title: string; revisions: Revision[] }
export const money = (cents: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'EUR' }).format(cents / 100)

export async function casesRequest<T>(path = '', body?: unknown): Promise<T> {
  const response = await fetch('/api/cases' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + sessionStorage.getItem('mechanicToken'), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}
