import { Router } from 'express';
import { verifyInitData } from '../telegram/verify.js';
import { ensureUserByTelegram } from '../repo/index.js';

export const tg = Router();

tg.post('/session', async (req, res) => {
  const initData = String(req.body?.initData || '');
  const botToken = process.env.TELEGRAM_BOT_TOKEN || '';
  if (!botToken) return res.status(500).json({ error: 'BOT_TOKEN_MISSING' });

  const v = verifyInitData(initData, botToken);
  if (!v.ok) return res.status(401).json({ error: 'INVALID_INIT_DATA', message: v.error });

  const tgUser = v.data?.user;
  const saved = await ensureUserByTelegram(String(tgUser.id), tgUser.first_name);
  res.json({ user: tgUser, app_user: saved });
});
