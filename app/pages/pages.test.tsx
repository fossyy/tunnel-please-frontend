import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import type { ReactNode } from 'react'
import Landing from '../pages/Landing'
import NotFound from '../pages/NotFound'
import Login from '../pages/Login'
import Account from '../pages/Account'

function render(element: ReactNode) {
  return renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>)
}

describe('pages render', () => {
  it('landing shows the terminal and the server picker', () => {
    const html = render(<Landing />)
    expect(html).toContain('Build your tunnel command')
    expect(html).toContain('Copy command')
    expect(html).toContain('$ ')
    expect(html).toContain('Server location')
    expect(html).toContain('us.tunel.live')
    expect(html).toContain('eu.tunel.live')
    expect(html).toContain('role="radiogroup"')
    expect((html.match(/type="radio"/g) || []).length).toBeGreaterThanOrEqual(3)
    expect(html).toContain('1 active tunnel per IP')
  })

  it('landing does not invent latency or offline claims', () => {
    const html = render(<Landing />)
    expect(html).not.toMatch(/\d+\s?ms/)
    expect(html).not.toContain('Operational')
    expect(html).not.toContain('open source')
  })

  it('not found page offers a route back', () => {
    expect(render(<NotFound />)).toContain('Page not found')
  })

  it('login page links to the Google flow and explains guest access', () => {
    const html = render(<Login />)
    expect(html).toContain('href="/api/auth/login"')
    expect(html).toContain('Continue with Google')
    expect(html).toContain('Guests do not need an account')
  })

  it('account page renders its loading state', () => {
    expect(render(<Account />)).toContain('Loading account')
  })
})
