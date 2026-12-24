import type { Route } from './+types/login'
import Login from '../pages/Login'

export function meta({}: Route.MetaArgs) {
  return [
    { title: 'Sign in | tunel.live' },
    { name: 'description', content: 'Sign in to tunel.live to manage SSH keys and forwarding settings.' },
  ]
}

export default Login
