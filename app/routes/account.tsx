import type { Route } from './+types/account'
import Account from '../pages/Account'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Account | tunel.live' },
    { name: 'description', content: 'Manage your tunel.live SSH username, forwarding settings, and SSH keys.' },
  ]
}

export default Account
