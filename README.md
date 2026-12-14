# Anna Pazyuk — portfolio

Static Next.js site; all content and media live in Sanity.

- **Edit content:** https://anna-pazyuk.sanity.studio (Sanity project `7kppucy7`, dataset `production`)
- **Site:** Next.js 16 static export (`out/`), hosted on Cloudflare

## Develop

```sh
npm install
npm run dev        # http://localhost:3000
npm run build      # static site → out/
```

Content is fetched from Sanity at build time, so publishing in the Studio needs a rebuild to go live.

## Studio

```sh
cd studio
npm install
npm run dev        # local Studio
npx sanity deploy  # publish schema changes to anna-pazyuk.sanity.studio
```

Schema: `studio/schemaTypes`. Projects are ordered by their `order` field (menu order).
`studio/migrations/import-from-pages.mjs` is the one-off import from the old hard-coded pages.
