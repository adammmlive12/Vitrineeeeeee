# Vitrine
Run: `npm start` (Node 22.13+, no packages to install), then open http://localhost:3000. Test: `npm test`.
Data lives in `data/`.

- `public/` frontend, `src/api.js` backend, `schema.sql` database, `functions/` Cloudflare Pages entry, `server.js` local server.

## Deploying later (not configured)
Pages output directory `public`; create a D1 database bound as `DB` (apply `schema.sql`) and an R2 bucket bound as `MEDIA`.
Password hashing may exceed the Workers free plan CPU limit. There is no email or password reset.
