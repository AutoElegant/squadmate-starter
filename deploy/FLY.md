# Fly.io Deploy

Prereqs: `flyctl` installed and account created.

```bash
flyctl launch --now --copy-config --no-deploy
# When asked for DB, choose 'No' (we use Neon/Railway) or add secrets later.
flyctl secrets set DATABASE_URL="postgres://..."
flyctl secrets set FACEIT_API_KEY="..."
flyctl deploy
```

App will be available at https://<app>.fly.dev
