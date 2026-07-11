# Hono URL shortener

A small in-memory URL shortener with a JSON API and browser frontend.

## Run

From the repository root:

```sh
bun examples/url-shortener/index.ts
```

Open `http://localhost:3000`.

## API

- `POST /api/links` with `{ "url": "https://example.com" }` creates a short link.
- `GET /api/links` lists links and click counts.
- `GET /api/links/:id` returns one link and its click count.
- `GET /:id` increments the click count and redirects to the original URL.

Links are stored in memory and reset when the server restarts.

## Test

```sh
bun test examples/url-shortener
bunx tsc -p examples/url-shortener/tsconfig.json
```
