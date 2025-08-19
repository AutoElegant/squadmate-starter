# Railway Deploy

1. Create a new Railway project and link your GitHub repo.
2. Add a **Service** from the `backend/` folder.
3. Add **PostgreSQL** plugin and copy its `DATABASE_URL` into service variables.
4. Set variables:
   - `PORT=4000`
   - `FACEIT_API_BASE=https://open.faceit.com/data/v4`
   - `FACEIT_API_KEY=<your server key>`
   - `FACEIT_GAME_ID=cs2`
5. Build Command: `npm i && npm run build`
6. Start Command: `npm start`
