import { Router } from 'express';
import { faceit } from './faceit.js';
import { tg } from './tg.js';
import { getPlayerById, inferLevel } from '../faceit/client.js';
import { pool } from '../db.js';
import { computeLevelBand, isCandidateAllowed } from '../util/levelband.js';

export const router = Router();
router.use('/faceit', faceit);
router.use('/tg', tg);

// Stub auth: replace with Faceit OAuth.
router.post('/auth/faceit/oauth/callback', async (req, res) => {
  res.json({ ok: true, note: 'TODO: Faceit OAuth' });
});

router.get('/me', async (req, res) => {
  // MVP: read our app user id from header
  const appUser = req.header('x-user-id');
  if (!appUser) return res.status(401).json({ error: 'NO_USER' });
  res.json({ id: appUser });
});

router.put('/me/preferences', async (req, res) => {
  const appUser = req.header('x-user-id');
  if (!appUser) return res.status(401).json({ error: 'NO_USER' });
  await savePreferences(appUser, req.body);
  res.json({ saved: true });
});

router.get('/search/candidates', async (req, res) => {
  const roles = String(req.query.roles || '').split(',').filter(Boolean);
  // Fetch current team band (stub)
  const band = { low: 5, high: 6 };
  // TODO: query eligible users by roles and band from DB
  const mock = [
    { user_id:'u1', nickname:'Maxim', level:6, elo:2175, roles:['IGL'], ct:{de_mirage:['A','Mid']} },
    { user_id:'u2', nickname:'Artem', level:5, elo:2050, roles:['Support'], ct:{de_inferno:['B']} }
  ].filter(x => isCandidateAllowed(band, x.level));
  res.json({ band, rolesRequested: roles, candidates: mock.slice(0, Number(req.query.limit||1)) });
});

router.get('/profiles/:userId', async (req, res) => {
  const { userId } = req.params;
  try {
    const p = await getPlayerById(userId);
    const { level, elo } = inferLevel(p);
    // Minimal normalized response for mobile
    res.json({ user_id: p.player_id, nickname: p.nickname, level, elo, avatar: (p as any).avatar });
  } catch (e:any) {
    res.status(502).json({ error: 'faceit_error', message: e?.message });
  }
});

router.post('/teams', async (req, res) => {
  const appUser = req.header('x-user-id');
  if (!appUser) return res.status(401).json({ error: 'NO_USER' });
  const team = await ensureTeamForUser(appUser);
  res.json({ team_id: team.id, title: team.title, level_band_low: team.level_band_low, level_band_high: team.level_band_high });
});

router.get('/teams/:id', async (req, res) => {
  const { id } = req.params;
  const ov = await teamOverview(id);
  if (!ov) return res.status(404).json({ error: 'TEAM_NOT_FOUND' });
  res.json(ov);
});

router.post('/teams/:id/invite', async (req, res) => {
  const { id } = req.params;
  const { to_user, role, candidate_level } = req.body;
  const ov = await teamOverview(id);
  if (!ov) return res.status(404).json({ error: 'TEAM_NOT_FOUND' });
  const band = { low: ov.level_band_low, high: ov.level_band_high };
  const levelOk = typeof candidate_level === 'number' ? isCandidateAllowed(band, candidate_level) : true;
  if (!levelOk) return res.status(409).json({ error:'LEVEL_BAND_CONFLICT', message:'Кандидат нарушает правило соседних уровней' });
  const snapshotId = await createSnapshot(id);
  const inv = await createInvitation(id, to_user, role, snapshotId);
  res.json({ ok: true, invitation_id: inv.id, snapshot_id: snapshotId });
});

router.get('/invitations', async (_req, res) => {
  // TODO: query
  res.json({ incoming:[], outgoing:[] });
});

router.post('/invitations/:id/respond', async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;
  // TODO: re-check band and update membership
  res.json({ id, status: action === 'accept' ? 'accepted' : 'declined' });
});

router.get('/chats', async (_req, res) => {
  res.json({ chats: [] });
});


router.get('/teams/:id/overview', async (req, res) => {
  const { id } = req.params;
  const ov = await teamOverview(id);
  if (!ov) return res.status(404).json({ error:'TEAM_NOT_FOUND' });
  res.json(ov);
});

router.get('/teams/:id/snapshot/:snapshot_id', async (req, res) => {
  const { snapshot_id } = req.params;
  const snap = await pool.query('select * from team_snapshots where id=$1', [snapshot_id]);
  if (snap.rowCount===0) return res.status(404).json({ error:'SNAPSHOT_NOT_FOUND' });
  res.json(snap.rows[0]);
});

router.get('/invitations', async (req, res) => {
  const appUser = req.header('x-user-id');
  if (!appUser) return res.status(401).json({ error: 'NO_USER' });
  const list = await listInvitations(appUser);
  res.json(list);
});

router.post('/invitations/:id/respond', async (req, res) => {
  const { id } = req.params;
  const { action } = req.body;
  if (!['accept','decline'].includes(action)) return res.status(400).json({ error:'BAD_ACTION' });
  const r = await respondInvitation(id, action);
  if (!r) return res.status(404).json({ error:'INV_NOT_FOUND' });
  res.json(r);
});


router.post('/chats', async (req, res) => {
  const { type, team_id, members } = req.body;
  res.json({ id: 'c1', type, team_id, members });
});

router.get('/chats/:id/messages', async (req, res) => {
  res.json({ chat_id: req.params.id, messages: [] });
});

router.post('/chats/:id/messages', async (req, res) => {
  res.json({ sent: { chat_id: req.params.id, text: req.body.text } });
});
