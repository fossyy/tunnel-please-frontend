import { Link } from 'react-router'
import { BTN, CONTAINER, TEXT_LINK } from '../lib/ui'

export default function Login() {
  return (
    <div className={`${CONTAINER} max-w-[680px] py-12 lg:py-16`}>
      <h1 className="text-[32px] font-medium leading-[1.15] tracking-[-0.025em] sm:text-[40px]">Sign in to tunel.live</h1>
      <p className="mt-4 max-w-[56ch] text-body">
        Sign in with Google to manage your SSH keys, set a forwarding password, and keep up to 3 active slugs
        and ports.
      </p>
      <p className="mt-3 max-w-[56ch] text-body">
        Guests do not need an account for HTTP/HTTPS or TCP tunnels. You can build and copy a command on the{' '}
        <Link className="text-action underline underline-offset-4 hover:text-ink" to="/#configure">
          configurator
        </Link>{' '}
        right away.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <a className={BTN} href="/api/auth/login">
          Continue with Google
        </a>
        <Link className={TEXT_LINK} to="/">
          Back to tunel.live
        </Link>
      </div>
    </div>
  )
}
