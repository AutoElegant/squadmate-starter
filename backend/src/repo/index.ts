import { pool } from '../db.js';
import { computeLevelBand } from '../util/levelband.js';

export async function ensureUserByTelegram(telegramId: string, tgFirstName?: string) {
  const q = `insert into users(telegram_id, nickname) values($1, $2)
             on conflict (telegram_id) do update set nickname = coalesce(users.nickname, EXCLUDED.nickname)
             returning id, telegram_id, nickname`;
  const { rows } = await pool.query(q, [telegramId, tgFirstName || null]);
  return rows[0];
}

export async function getUserById(userId: string) {
  const { rows } = await pool.query('select id, telegram_id, nickname from users where id = $1', [userId]);
  return rows[0] || null;
}

export async function savePreferences(userId: string, prefs: any) {
  const q = `insert into preferences(user_id, t_roles, ct_positions, elo_min, elo_max, languages, active_hours, servers)
             values($1,$2,$3,$4,$5,$6,$7,$8)
             on conflict (user_id) do update set
                t_roles=EXCLUDED.t_roles, ct_positions=EXCLUDED.ct_positions,
                elo_min=EXCLUDED.elo_min, elo_max=EXCLUDED.elo_max,
                languages=EXCLUDED.languages, active_hours=EXCLUDED.active_hours, servers=EXCLUDED.servers`;
  await pool.query(q, [userId, prefs.t_roles||[], prefs.ct_positions||{}, prefs.elo_min||null, prefs.elo_max||null, prefs.languages||[], prefs.active_hours||{}, prefs.servers||[]]);
}

export async function getPreferences(userId: string) {
  const { rows } = await pool.query('select * from preferences where user_id=$1', [userId]);
  return rows[0] || null;
}

export async function ensureTeamForUser(userId: string) {
  // get team where user is owner or member
  const ex = await pool.query('select t.* from teams t join team_members m on m.team_id=t.id where m.user_id=$1 limit 1', [userId]);
  if (ex.rowCount > 0) return ex.rows[0];
  // create a team and add user as member without role
  const t = await pool.query('insert into teams(owner_id, title, level_band_low, level_band_high) values($1,$2,1,1) returning *', [userId, 'Моя команда']);
  await pool.query('insert into team_members(team_id, user_id, role, faceit_level) values($1,$2,$3,$4)', [t.rows[0].id, userId, null, null]);
  return t.rows[0];
}

export async function teamOverview(teamId: string) {
  const t = await pool.query('select * from teams where id=$1', [teamId]);
  if (t.rowCount === 0) return null;
  const members = await pool.query('select user_id, role, faceit_level from team_members where team_id=$1', [teamId]);
  // compute band
  const levels = members.rows.map(r => r.faceit_level).filter((x:any)=> typeof x === 'number');
  let band = { low: 1, high: 1 };
  if (levels.length) {
    band = computeLevelBand(levels as number[]);
  }
  return { ...t.rows[0], members: members.rows, level_band_low: band.low, level_band_high: band.high };
}

export async function recomputeTeamBand(teamId: string) {
  const ov = await teamOverview(teamId);
  if (!ov) return null;
  await pool.query('update teams set level_band_low=$2, level_band_high=$3 where id=$1', [teamId, ov.level_band_low, ov.level_band_high]);
  return ov;
}

export async function createSnapshot(teamId: string) {
  const ov = await teamOverview(teamId);
  const snap = await pool.query('insert into team_snapshots(team_id, members) values($1,$2) returning id', [teamId, JSON.stringify(ov)]);
  return snap.rows[0].id;
}

export async function createInvitation(teamId: string, toUser: string, role: string, snapshotId: string) {
  const ins = await pool.query('insert into invitations(team_id, to_user, role, status, snapshot_id) values($1,$2,$3,$4,$5) returning *',
    [teamId, toUser, role, 'pending', snapshotId]);
  return ins.rows[0];
}

export async function listInvitations(userId: string) {
  const incoming = await pool.query('select * from invitations where to_user=$1 order by created_at desc', [userId]);
  const outgoing = await pool.query(`select i.* from invitations i join teams t on i.team_id=t.id where t.owner_id=$1 order by i.created_at desc`, [userId]);
  return { incoming: incoming.rows, outgoing: outgoing.rows };
}

export async function respondInvitation(invId: string, action: 'accept'|'decline') {
  const invQ = await pool.query('select * from invitations where id=$1', [invId]);
  if (invQ.rowCount === 0) return null;
  const inv = invQ.rows[0];
  if (action === 'accept') {
    await pool.query('update invitations set status=$2 where id=$1', [invId, 'accepted']);
    // add to team_members (role from invitation)
    await pool.query('insert into team_members(team_id, user_id, role, faceit_level) values($1,$2,$3,$4) on conflict do nothing',
      [inv.team_id, inv.to_user, inv.role, null]);
    await recomputeTeamBand(inv.team_id);
  } else {
    await pool.query('update invitations set status=$2 where id=$1', [invId, 'declined']);
  }
  return { ...inv, status: action === 'accept' ? 'accepted' : 'declined' };
}
