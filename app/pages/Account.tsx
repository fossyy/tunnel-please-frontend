import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import type { FormEvent } from 'react'
import { addSSHKey, deleteSSHKey, getMe, logout, updateSettings } from '../lib/auth'
import type { Account } from '../lib/auth'
import { SSH_PORT } from '../lib/command'
import { DEFAULT_SERVER, SERVERS } from '../data/servers'
import { BTN, CONTAINER, H1, TEXT_LINK } from '../lib/ui'
import { copyText } from '../lib/clipboard'

const FIELD =
  'min-h-12 w-full rounded-sm border border-muted bg-surface px-3 text-base text-ink focus:border-action'
const LABEL = 'mb-2 block text-sm font-semibold text-ink'
const HINT = 'mt-1.5 text-[13px] text-muted'
const ERROR = 'mt-1.5 text-[13px] font-medium text-error'
const STATUS = 'mt-3 text-[13px] font-medium text-success'
const BTN_QUIET =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-line bg-surface px-4 text-[15px] font-semibold text-ink transition-colors duration-150 hover:bg-subtle disabled:cursor-not-allowed disabled:text-muted'

export default function Account() {
  const navigate = useNavigate()
  const [account, setAccount] = useState<Account | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [requirePassword, setRequirePassword] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [settingsError, setSettingsError] = useState<string | null>(null)
  const [settingsStatus, setSettingsStatus] = useState<string | null>(null)

  const [keyName, setKeyName] = useState('')
  const [publicKey, setPublicKey] = useState('')
  const [keyBusy, setKeyBusy] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [keyError, setKeyError] = useState<string | null>(null)
  const [keyStatus, setKeyStatus] = useState<string | null>(null)

  const [copyStatus, setCopyStatus] = useState<string | null>(null)
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [signingOut, setSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  async function load() {
    setLoading(true)
    setLoadError(null)
    try {
      const me = await getMe()
      setAccount(me)
      if (me) setRequirePassword(me.requirePassword)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load your account.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  async function onCopyUsername() {
    if (!account) return
    const ok = await copyText(account.sshIdentifier)
    setCopyStatus(ok ? 'Copied.' : 'Copy failed. Select the username and copy it manually.')
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyStatus(null), 4000)
  }

  async function onSaveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!account) return
    setSettingsError(null)
    setSettingsStatus(null)
    if (password !== confirmPassword) {
      setSettingsError('Passwords do not match.')
      return
    }
    if (requirePassword && !password && !account.hasPassword) {
      setSettingsError('Set a password before requiring it.')
      return
    }
    setSaving(true)
    try {
      const updated = await updateSettings({ requirePassword, ...(password ? { password } : {}) })
      setAccount(updated)
      setRequirePassword(updated.requirePassword)
      setPassword('')
      setConfirmPassword('')
      setSettingsStatus('Settings saved.')
    } catch (error) {
      setSettingsError(error instanceof Error ? error.message : 'Could not save settings.')
    } finally {
      setSaving(false)
    }
  }

  async function onAddKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setKeyError(null)
    setKeyStatus(null)
    if (!publicKey.trim()) {
      setKeyError('Paste your public key.')
      return
    }
    setKeyBusy(true)
    try {
      const created = await addSSHKey({ name: keyName.trim() || undefined, publicKey: publicKey.trim() })
      setAccount((current) => (current ? { ...current, sshKeys: [...current.sshKeys, created] } : current))
      setKeyName('')
      setPublicKey('')
      setKeyStatus('SSH key added.')
    } catch (error) {
      setKeyError(error instanceof Error ? error.message : 'Could not add SSH key.')
    } finally {
      setKeyBusy(false)
    }
  }

  async function onDeleteKey(id: string) {
    setKeyError(null)
    setKeyStatus(null)
    setDeletingId(id)
    try {
      await deleteSSHKey(id)
      setAccount((current) =>
        current ? { ...current, sshKeys: current.sshKeys.filter((key) => key.id !== id) } : current,
      )
      setKeyStatus('SSH key removed.')
    } catch (error) {
      setKeyError(error instanceof Error ? error.message : 'Could not remove SSH key.')
    } finally {
      setDeletingId(null)
    }
  }

  async function onSignOut() {
    setSignOutError(null)
    setSigningOut(true)
    try {
      await logout()
      navigate('/')
    } catch (error) {
      setSignOutError(error instanceof Error ? error.message : 'Could not sign out.')
      setSigningOut(false)
    }
  }

  if (loading) {
    return (
      <div className={`${CONTAINER} max-w-[760px] py-12 lg:py-16`}>
        <h1 className={`${H1} text-[32px] sm:text-[40px] lg:text-[44px]`}>Account</h1>
        <p className="mt-6 text-muted" role="status">
          Loading account…
        </p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className={`${CONTAINER} max-w-[760px] py-12 lg:py-16`}>
        <h1 className={`${H1} text-[32px] sm:text-[40px] lg:text-[44px]`}>Account</h1>
        <p className="mt-6 text-error" role="alert">
          {loadError}
        </p>
        <button type="button" className={`${BTN} mt-4`} onClick={() => void load()}>
          Try again
        </button>
      </div>
    )
  }

  if (!account) {
    return (
      <div className={`${CONTAINER} max-w-[760px] py-12 lg:py-16`}>
        <h1 className={`${H1} text-[32px] sm:text-[40px] lg:text-[44px]`}>Account</h1>
        <p className="mt-4 max-w-[56ch] text-body">
          You are not signed in. Sign in with Google to manage your SSH keys and forwarding settings.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link className={BTN} to="/login">
            Sign in
          </Link>
          <Link className={TEXT_LINK} to="/">
            Back to tunel.live
          </Link>
        </div>
      </div>
    )
  }

  const defaultHost = SERVERS.find((server) => server.id === DEFAULT_SERVER)?.host ?? 'sgp.tunel.live'
  const exampleCommand = `ssh ${account.sshIdentifier}@${defaultHost} -p ${SSH_PORT} -R 443:localhost:8000`

  return (
    <div className={`${CONTAINER} max-w-[760px] py-12 lg:py-16`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={`${H1} text-[32px] sm:text-[40px] lg:text-[44px]`}>Account</h1>
          <p className="mt-3 text-body">
            {account.name} · {account.email}
          </p>
        </div>
        <button type="button" className={BTN_QUIET} onClick={() => void onSignOut()} disabled={signingOut}>
          {signingOut ? 'Signing out…' : 'Sign out'}
        </button>
      </div>
      {signOutError && (
        <p className={`${ERROR} mt-2`} role="alert">
          {signOutError}
        </p>
      )}

      <section className="mt-10" aria-labelledby="ssh-username-heading">
        <h2 id="ssh-username-heading" className="text-[22px] font-medium tracking-[-0.015em]">
          SSH username
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <code className="rounded-sm bg-subtle px-3 py-2 font-mono text-[15px] text-ink">{account.sshIdentifier}</code>
          <button
            type="button"
            className={BTN_QUIET}
            onClick={() => void onCopyUsername()}
            aria-label={`Copy SSH username ${account.sshIdentifier}`}
          >
            Copy
          </button>
        </div>
        <p className="mt-2 text-[13px] text-muted" role="status">
          {copyStatus}
        </p>
        <p className="mt-3 text-sm text-muted">Example command</p>
        <pre className="mt-2 overflow-x-auto rounded-md border border-term-text/15 bg-term px-3.5 py-3 font-mono text-[13px] text-term-text">
          <code>{exampleCommand}</code>
        </pre>
        <p className="mt-3 text-sm text-muted">
          Up to {account.limits.maxSlugs} active slugs and {account.limits.maxPorts} active TCP ports.
        </p>
      </section>

      <section className="mt-10 border-t border-line pt-8" aria-labelledby="forwarding-heading">
        <h2 id="forwarding-heading" className="text-[22px] font-medium tracking-[-0.015em]">
          Password and forwarding
        </h2>
        <p className="mt-2 text-sm text-muted">
          {account.sshKeys.length > 0
            ? 'You have SSH keys added, so key authentication is required instead of a password.'
            : 'When you add SSH keys, key authentication is required instead of a password.'}
        </p>
        <form className="mt-5 flex max-w-[480px] flex-col gap-4" onSubmit={(event) => void onSaveSettings(event)} noValidate>
          <div className="flex items-start gap-3">
            <input
              id="require-password"
              type="checkbox"
              checked={requirePassword}
              onChange={(event) => setRequirePassword(event.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 accent-action"
            />
            <label htmlFor="require-password" className="text-[15px] font-medium text-ink">
              Require password before forwarding
            </label>
          </div>
          <div>
            <label htmlFor="new-password" className={LABEL}>
              New password
            </label>
            <input
              id="new-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby="new-password-hint"
              className={FIELD}
            />
            <p id="new-password-hint" className={HINT}>
              {account.hasPassword ? 'Leave blank to keep your current password.' : 'No password is set yet.'}
            </p>
          </div>
          <div>
            <label htmlFor="confirm-password" className={LABEL}>
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              aria-invalid={Boolean(confirmPassword && password !== confirmPassword)}
              className={FIELD}
            />
          </div>
          {settingsError && (
            <p className={ERROR} role="alert">
              {settingsError}
            </p>
          )}
          {settingsStatus && (
            <p className={STATUS} role="status">
              {settingsStatus}
            </p>
          )}
          <div>
            <button type="submit" className={BTN} disabled={saving}>
              {saving ? 'Saving…' : 'Save settings'}
            </button>
          </div>
        </form>
      </section>

      <section className="mt-10 border-t border-line pt-8" aria-labelledby="ssh-keys-heading">
        <h2 id="ssh-keys-heading" className="text-[22px] font-medium tracking-[-0.015em]">
          SSH keys
        </h2>
        {account.sshKeys.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No SSH keys added.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {account.sshKeys.map((key) => (
              <li key={key.id} className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-line bg-surface p-4">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{key.name || 'Unnamed key'}</p>
                  <p className="mt-1 break-all font-mono text-[13px] text-muted">{key.fingerprint}</p>
                  <p className="mt-1 text-[13px] text-muted">Added {new Date(key.createdAt).toLocaleDateString()}</p>
                </div>
                <button
                  type="button"
                  className={BTN_QUIET}
                  onClick={() => void onDeleteKey(key.id)}
                  disabled={deletingId === key.id}
                  aria-label={`Delete SSH key ${key.name || key.fingerprint}`}
                >
                  {deletingId === key.id ? 'Deleting…' : 'Delete'}
                </button>
              </li>
            ))}
          </ul>
        )}
        <form className="mt-6 flex max-w-[560px] flex-col gap-4" onSubmit={(event) => void onAddKey(event)} noValidate>
          <div>
            <label htmlFor="key-name" className={LABEL}>
              Key name
            </label>
            <input
              id="key-name"
              type="text"
              value={keyName}
              onChange={(event) => setKeyName(event.target.value)}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="key-public" className={LABEL}>
              Public key
            </label>
            <textarea
              id="key-public"
              rows={4}
              value={publicKey}
              onChange={(event) => setPublicKey(event.target.value)}
              aria-describedby="key-public-hint"
              className={`${FIELD} min-h-24 py-3 font-mono text-[13px]`}
            />
            <p id="key-public-hint" className={HINT}>
              Paste an OpenSSH public key, such as ssh-ed25519 or ssh-rsa.
            </p>
          </div>
          {keyError && (
            <p className={ERROR} role="alert">
              {keyError}
            </p>
          )}
          {keyStatus && (
            <p className={STATUS} role="status">
              {keyStatus}
            </p>
          )}
          <div>
            <button type="submit" className={BTN} disabled={keyBusy}>
              {keyBusy ? 'Adding…' : 'Add SSH key'}
            </button>
          </div>
        </form>
      </section>

      <div className="mt-10 border-t border-line pt-6">
        <Link className={TEXT_LINK} to="/#configure">
          Build a tunnel command
        </Link>
      </div>
    </div>
  )
}
