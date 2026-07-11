import { Hono } from '../../src'

type Link = {
  id: string
  url: string
  clicks: number
  createdAt: string
}

type CreateAppOptions = {
  createId?: () => string
}

const page = String.raw`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hono Shortener</title>
    <style>
      :root {
        color-scheme: dark;
        font-family:
          Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI",
          sans-serif;
        background: #08110f;
        color: #f2f7f4;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        background:
          radial-gradient(circle at 12% 10%, rgba(255, 91, 53, 0.2), transparent 28rem),
          radial-gradient(circle at 88% 88%, rgba(38, 208, 124, 0.16), transparent 30rem),
          #08110f;
      }

      main {
        width: min(920px, calc(100% - 32px));
        margin: 0 auto;
        padding: 72px 0;
      }

      header {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 36px;
      }

      .mark {
        display: grid;
        width: 48px;
        height: 48px;
        place-items: center;
        border-radius: 14px;
        background: #ff5b35;
        box-shadow: 0 16px 40px rgba(255, 91, 53, 0.25);
        font-size: 24px;
        font-weight: 900;
      }

      h1,
      h2,
      p {
        margin: 0;
      }

      h1 {
        font-size: clamp(28px, 5vw, 44px);
        letter-spacing: -0.05em;
      }

      header p,
      .empty,
      .meta,
      #status {
        color: #9eb2a8;
      }

      .panel {
        border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 22px;
        background: rgba(15, 28, 24, 0.86);
        box-shadow: 0 24px 80px rgba(0, 0, 0, 0.24);
        backdrop-filter: blur(18px);
      }

      form {
        display: flex;
        gap: 12px;
        padding: 18px;
      }

      input,
      button {
        min-height: 50px;
        border: 0;
        border-radius: 14px;
        font: inherit;
      }

      input {
        min-width: 0;
        flex: 1;
        padding: 0 18px;
        outline: 1px solid rgba(255, 255, 255, 0.1);
        background: #0a1713;
        color: inherit;
      }

      input:focus {
        outline: 2px solid #26d07c;
      }

      button {
        padding: 0 22px;
        background: #26d07c;
        color: #06110d;
        cursor: pointer;
        font-weight: 800;
      }

      button:hover {
        filter: brightness(1.08);
      }

      button:disabled {
        cursor: wait;
        opacity: 0.65;
      }

      #status {
        min-height: 22px;
        padding: 0 20px 18px;
        font-size: 14px;
      }

      #status.error {
        color: #ff8d74;
      }

      .links {
        margin-top: 34px;
      }

      .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 14px;
      }

      .section-heading h2 {
        font-size: 18px;
      }

      .count {
        border-radius: 999px;
        padding: 5px 10px;
        background: rgba(38, 208, 124, 0.12);
        color: #74e6aa;
        font-size: 13px;
        font-weight: 700;
      }

      #link-list {
        display: grid;
        gap: 10px;
      }

      .link-card {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 18px;
        align-items: center;
        padding: 18px 20px;
      }

      .short-row {
        display: flex;
        gap: 10px;
        align-items: center;
        margin-bottom: 7px;
      }

      .short-link {
        overflow: hidden;
        color: #74e6aa;
        font-weight: 800;
        text-decoration: none;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .copy {
        min-height: 30px;
        padding: 0 10px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 8px;
        background: transparent;
        color: #cbd8d2;
        font-size: 12px;
      }

      .original {
        overflow: hidden;
        color: #9eb2a8;
        font-size: 13px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .clicks {
        min-width: 86px;
        text-align: right;
      }

      .clicks strong {
        display: block;
        font-size: 24px;
      }

      .meta {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }

      .empty {
        padding: 38px;
        text-align: center;
      }

      @media (max-width: 620px) {
        main {
          padding: 36px 0;
        }

        form {
          flex-direction: column;
        }

        .link-card {
          grid-template-columns: 1fr;
        }

        .clicks {
          text-align: left;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <header>
        <div class="mark">H</div>
        <div>
          <h1>Hono Shortener</h1>
          <p>Tiny links, instant click tracking.</p>
        </div>
      </header>

      <section class="panel" aria-labelledby="create-heading">
        <form id="shorten-form">
          <label for="url" hidden>URL to shorten</label>
          <input id="url" name="url" type="url" placeholder="https://example.com/long-url" required />
          <button type="submit">Shorten URL</button>
        </form>
        <p id="status" role="status" aria-live="polite"></p>
      </section>

      <section class="links" aria-labelledby="links-heading">
        <div class="section-heading">
          <h2 id="links-heading">Recent links</h2>
          <span class="count" id="link-count">0 links</span>
        </div>
        <div id="link-list"></div>
      </section>
    </main>

    <script>
      const form = document.querySelector('#shorten-form')
      const input = document.querySelector('#url')
      const status = document.querySelector('#status')
      const list = document.querySelector('#link-list')
      const count = document.querySelector('#link-count')

      const setStatus = (message, isError = false) => {
        status.textContent = message
        status.classList.toggle('error', isError)
      }

      const render = (links) => {
        list.replaceChildren()
        count.textContent = links.length + (links.length === 1 ? ' link' : ' links')

        if (links.length === 0) {
          const empty = document.createElement('div')
          empty.className = 'panel empty'
          empty.textContent = 'Your shortened links will appear here.'
          list.append(empty)
          return
        }

        for (const link of links) {
          const card = document.createElement('article')
          card.className = 'panel link-card'

          const details = document.createElement('div')
          const shortRow = document.createElement('div')
          shortRow.className = 'short-row'

          const shortLink = document.createElement('a')
          shortLink.className = 'short-link'
          shortLink.href = link.shortUrl
          shortLink.target = '_blank'
          shortLink.rel = 'noreferrer'
          shortLink.textContent = link.shortUrl
          shortLink.addEventListener('click', () => setTimeout(loadLinks, 500))

          const copy = document.createElement('button')
          copy.className = 'copy'
          copy.type = 'button'
          copy.textContent = 'Copy'
          copy.addEventListener('click', async () => {
            await navigator.clipboard.writeText(link.shortUrl)
            copy.textContent = 'Copied'
            setTimeout(() => {
              copy.textContent = 'Copy'
            }, 1200)
          })

          const original = document.createElement('p')
          original.className = 'original'
          original.title = link.url
          original.textContent = link.url

          const clickStats = document.createElement('div')
          clickStats.className = 'clicks'
          const clickValue = document.createElement('strong')
          clickValue.textContent = link.clicks
          const clickLabel = document.createElement('span')
          clickLabel.className = 'meta'
          clickLabel.textContent = link.clicks === 1 ? 'click' : 'clicks'

          shortRow.append(shortLink, copy)
          details.append(shortRow, original)
          clickStats.append(clickValue, clickLabel)
          card.append(details, clickStats)
          list.append(card)
        }
      }

      const loadLinks = async () => {
        const response = await fetch('/api/links')
        render(await response.json())
      }

      form.addEventListener('submit', async (event) => {
        event.preventDefault()
        const button = form.querySelector('button')
        button.disabled = true
        setStatus('Creating your short link…')

        try {
          const response = await fetch('/api/links', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ url: input.value }),
          })
          const result = await response.json()

          if (!response.ok) {
            throw new Error(result.error)
          }

          input.value = ''
          setStatus('Short link created: ' + result.shortUrl)
          await loadLinks()
        } catch (error) {
          setStatus(error instanceof Error ? error.message : 'Could not create the link.', true)
        } finally {
          button.disabled = false
          input.focus()
        }
      })

      loadLinks()
    </script>
  </body>
</html>`

const defaultCreateId = () => crypto.randomUUID().replaceAll('-', '').slice(0, 7)

const parseUrl = (value: unknown) => {
  if (typeof value !== 'string' || value.length > 2048) {
    return
  }

  try {
    const url = new URL(value)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return url.toString()
    }
  } catch {}
}

export const createApp = ({ createId = defaultCreateId }: CreateAppOptions = {}) => {
  const app = new Hono()
  const links = new Map<string, Link>()

  const responseLink = (link: Link, origin: string) => ({
    ...link,
    shortUrl: new URL(`/${link.id}`, origin).toString(),
  })

  app.get('/', (c) => c.html(page))

  app.get('/api/links', (c) => {
    const origin = new URL(c.req.url).origin
    const response = [...links.values()]
      .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
      .map((link) => responseLink(link, origin))
    return c.json(response)
  })

  app.post('/api/links', async (c) => {
    let body: unknown

    try {
      body = await c.req.json()
    } catch {
      return c.json({ error: 'Send a JSON body with a valid URL.' }, 400)
    }

    const url =
      typeof body === 'object' && body !== null && 'url' in body ? parseUrl(body.url) : undefined

    if (!url) {
      return c.json({ error: 'Enter a valid HTTP or HTTPS URL.' }, 400)
    }

    let id = createId()
    while (links.has(id)) {
      id = createId()
    }

    const link: Link = {
      id,
      url,
      clicks: 0,
      createdAt: new Date().toISOString(),
    }
    links.set(id, link)

    return c.json(responseLink(link, new URL(c.req.url).origin), 201)
  })

  app.get('/api/links/:id', (c) => {
    const link = links.get(c.req.param('id'))
    if (!link) {
      return c.json({ error: 'Short link not found.' }, 404)
    }
    return c.json(responseLink(link, new URL(c.req.url).origin))
  })

  app.get('/:id', (c) => {
    const link = links.get(c.req.param('id'))
    if (!link) {
      return c.text('Short link not found.', 404)
    }

    link.clicks += 1
    return c.redirect(link.url, 302)
  })

  return app
}

export default createApp()
