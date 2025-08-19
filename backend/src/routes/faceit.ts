import { Router } from 'express';
import { getPlayerByNickname, getPlayerById, getPlayerStats, getPlayerHistory, inferLevel } from '../faceit/client.js';

export const faceit = Router();

// GET /api/faceit/player?nickname=
faceit.get('/player', async (req, res) => {
  try {
    const nickname = String(req.query.nickname || '');
    if (!nickname) return res.status(400).json({ error: 'nickname_required' });
    const player = await getPlayerByNickname(nickname);
    const level = inferLevel(player);
    res.json({ player, ...level });
  } catch (e:any) {
    res.status(502).json({ error: 'faceit_error', message: e?.message });
  }
});

// GET /api/faceit/player/:id
faceit.get('/player/:id', async (req, res) => {
  try {
    const player = await getPlayerById(req.params.id);
    const level = inferLevel(player);
    res.json({ player, ...level });
  } catch (e:any) {
    res.status(502).json({ error: 'faceit_error', message: e?.message });
  }
});

// GET /api/faceit/player/:id/stats
faceit.get('/player/:id/stats', async (req, res) => {
  try {
    const stats = await getPlayerStats(req.params.id);
    res.json(stats);
  } catch (e:any) {
    res.status(502).json({ error: 'faceit_error', message: e?.message });
  }
});

// GET /api/faceit/player/:id/history
faceit.get('/player/:id/history', async (req, res) => {
  try {
    const from = req.query.from ? Number(req.query.from) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const history = await getPlayerHistory(req.params.id, from, limit);
    res.json(history);
  } catch (e:any) {
    res.status(502).json({ error: 'faceit_error', message: e?.message });
  }
});
