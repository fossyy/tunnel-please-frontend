export type SSHKey = {
  id: string
  name: string
  publicKey: string
  fingerprint: string
  createdAt: string
}

export type Account = {
  id: string
  name: string
  email: string
  sshIdentifier: string
  requirePassword: boolean
  hasPassword: boolean
  sshKeys: SSHKey[]
  limits: { maxSlugs: number; maxPorts: number }
}

async function readError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { error?: unknown }
    if (typeof data?.error === 'string') return data.error
  } catch {
  }
  return `Request failed (${res.status})`
}

export async function getMe(): Promise<Account | null> {
  const res = await fetch('/api/auth/me', { credentials: 'include' })
  if (res.status === 401) return null
  if (!res.ok) throw new Error(await readError(res))
  return (await res.json()) as Account
}

export async function updateSettings(body: { requirePassword?: boolean; password?: string }): Promise<Account> {
  const res = await fetch('/api/auth/settings', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(await readError(res))
  return (await res.json()) as Account
}

export async function addSSHKey(input: { name?: string; publicKey: string }): Promise<SSHKey> {
  const res = await fetch('/api/auth/ssh-keys', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error(await readError(res))
  return (await res.json()) as SSHKey
}

export async function deleteSSHKey(id: string): Promise<void> {
  const res = await fetch(`/api/auth/ssh-keys/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    credentials: 'include',
  })
  if (!res.ok) throw new Error(await readError(res))
}

export async function logout(): Promise<void> {
  const res = await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
  if (!res.ok) throw new Error(await readError(res))
}
