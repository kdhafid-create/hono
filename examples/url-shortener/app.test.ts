import { describe, expect, it } from 'bun:test'
import { createApp } from './app'

describe('URL shortener', () => {
  it('creates, redirects, and tracks a short link', async () => {
    const app = createApp({ createId: () => 'hono123' })
    const created = await app.request('/api/links', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: 'https://example.com/article' }),
    })

    expect(created.status).toBe(201)
    expect(await created.json()).toEqual({
      id: 'hono123',
      url: 'https://example.com/article',
      shortUrl: 'http://localhost/hono123',
      clicks: 0,
      createdAt: expect.any(String),
    })

    const redirected = await app.request('/hono123')
    expect(redirected.status).toBe(302)
    expect(redirected.headers.get('location')).toBe('https://example.com/article')

    const stats = await app.request('/api/links/hono123')
    expect(stats.status).toBe(200)
    expect((await stats.json()).clicks).toBe(1)
  })

  it('rejects invalid and unsupported URLs', async () => {
    const app = createApp()
    const response = await app.request('/api/links', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: 'javascript:alert(1)' }),
    })

    expect(response.status).toBe(400)
    expect(await response.json()).toEqual({ error: 'Enter a valid HTTP or HTTPS URL.' })
  })

  it('returns 404 for an unknown short link', async () => {
    const response = await createApp().request('/missing')

    expect(response.status).toBe(404)
    expect(await response.text()).toBe('Short link not found.')
  })
})
