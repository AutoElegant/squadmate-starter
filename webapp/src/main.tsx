import React, { useEffect, useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import './style.css';
import { API_URL } from './env';

declare global { interface Window { Telegram?: any; } }

type View = 'home' | 'prefs' | 'search' | 'profile' | 'team' | 'invitations' | 'chats' | 'chat';

function useTelegram() {
  const tg = window.Telegram?.WebApp;
  useEffect(() => { tg?.expand(); }, []);
  return tg;
}

async function api(path: string, opts: any = {}, userId?: string) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers||{}) };
  if (userId) (headers as any)['x-user-id'] = userId;
  const res = await fetch(`${API_URL}${path}`, { ...opts, headers });
  return res.json();
}

const MAPS = ['de_mirage','de_inferno','de_nuke','de_overpass','de_ancient','de_anubis'];

function App() {
  const tg = useTelegram();
  const [view, setView] = useState<View>('home');
  const [me, setMe] = useState<any>(null);   // Telegram user
  const [appUserId, setAppUserId] = useState<string>('');
  const [team, setTeam] = useState<any>(null);
  const [candidate, setCandidate] = useState<any>(null);
  const [prefs, setPrefs] = useState<any>(() => ({
    t_roles: ['IGL','Support'],
    ct_positions: Object.fromEntries(MAPS.map(m=>[m,{A:true,B:false,Mid:true}]))
  }));

  // Bootstrap session from TG initData
  useEffect(() => {
    (async () => {
      const initData = tg?.initData;
      const session = await api('/tg/session', { method:'POST', body: JSON.stringify({ initData }) });
      if (session?.error) return alert(session.message || 'TG auth error');
      setMe(session.user);
      setAppUserId(session.app_user?.id);
      const t = await api('/teams', { method:'POST' }, session.app_user?.id);
      setTeam(t);
    })();
  }, []);

  // Theme sync with Telegram
  useEffect(() => {
    const p = tg?.themeParams || {};
    const css = (k: string, v: string) => document.documentElement.style.setProperty(k, v);
    if (p.bg_color) css('--bg', p.bg_color);
    if (p.secondary_bg_color) css('--card', p.secondary_bg_color);
    if (p.text_color) css('--text', p.text_color);
    if (p.hint_color) css('--muted', p.hint_color);
    if (p.button_color) css('--accent', p.button_color);
  }, [tg?.themeParams]);

  const openProfile = async (id: string) => {
    const prof = await api(`/profiles/${id}`, {}, appUserId);
    setCandidate(prof);
    setView('profile');
  };

  const savePreferences = async () => {
    await api('/me/preferences', { method:'PUT', body: JSON.stringify(prefs) }, appUserId);
    alert('Предпочтения сохранены');
    setView('home');
  };

  const loadCandidate = async () => {
    const roles = (prefs.t_roles || []).join(',');
    const data = await api(`/search/candidates?roles=${encodeURIComponent(roles)}&limit=1`, {}, appUserId);
    setCandidate(data.candidates?.[0] || null);
  };

  const inviteCandidate = async () => {
    if (!candidate) return;
    const res = await api(`/teams/${team.team_id}/invite`, { method:'POST', body: JSON.stringify({ to_user: candidate.user_id, role: (prefs.t_roles||[])[0], candidate_level: candidate.level || null }) }, appUserId);
    if (res.error) return alert(res.message || res.error);
    alert('Приглашение отправлено');
    await loadCandidate();
  };

  return (
    <div className="container">
      <div className="card">
        <div className="row" style={{ justifyContent:'space-between' }}>
          <div><div className="h1">SquadMate · Telegram</div><div className="badge">ID: {me?.id||'...'}</div></div>
          <div className="row"><button className="btn ghost" onClick={()=>setView('prefs')}>Предпочтения</button><button className="btn ghost" onClick={()=>setView('team')}>Команда</button><button className="btn ghost" onClick={()=>setView('invitations')}>Инвайты</button></div>
        </div>
      </div>

      {view==='home' && (
        <>
          <div className="card">
            <div className="h2">Быстрые действия</div>
            <div className="row" style={{ flexWrap:'wrap', gap:10 }}>
              <button className="btn" onClick={()=>{ setView('search'); loadCandidate(); }}>Найти тиммейтов</button>
              <button className="btn ghost" onClick={()=>setView('chats')}>Чаты</button>
              <button className="btn ghost" onClick={()=>setView('team')}>Состав команды</button>
            </div>
          </div>
        </>
      )}

      {view==='prefs' && (
        <div className="card">
          <div className="h2">Роли за T</div>
          <div className="row" style={{ flexWrap:'wrap' }}>
            {['IGL','Support','AWPer','Entry','Lurker'].map(r => {
              const active = (prefs.t_roles||[]).includes(r);
              return <button key={r} className={'tab '+(active?'active':'')} onClick={()=>{
                const set = new Set(prefs.t_roles||[]); active ? set.delete(r) : set.add(r);
                setPrefs({ ...prefs, t_roles: Array.from(set) });
              }}>{r}</button>
            })}
          </div>
          <div className="h2" style={{ marginTop:12 }}>Позиции за CT</div>
          {MAPS.map(m => (
            <div key={m} className="card" style={{ background:'#101521' }}>
              <div className="row" style={{ justifyContent:'space-between' }}>
                <strong>{m}</strong>
                <span className="badge">A/B/Mid</span>
              </div>
              <div className="row" style={{ gap:8 }}>
                {['A','B','Mid'].map(p=>{
                  const on = prefs.ct_positions?.[m]?.[p];
                  return <button key={p} className={'tab '+(on?'active':'')} onClick={()=>{
                    const cp = { ...(prefs.ct_positions||{}) };
                    cp[m] = cp[m] || { A:false, B:false, Mid:false };
                    cp[m][p] = !cp[m][p];
                    setPrefs({ ...prefs, ct_positions: cp });
                  }}>{p}</button>;
                })}
              </div>
            </div>
          ))}
          <div className="row" style={{ gap:8, marginTop:10 }}>
            <button className="btn" onClick={savePreferences}>Сохранить</button>
            <button className="btn ghost" onClick={()=>setView('home')}>Отмена</button>
          </div>
        </div>
      )}

      {view==='search' && (
        <div className="card">
          <div className="h2">Подбор кандидатов</div>
          {!candidate && <div className="empty">Кандидатов пока нет. Нажмите «Обновить».</div>}
          {candidate && (
            <div className="grid">
              <div className="row" style={{ justifyContent:'space-between' }}>
                <div className="h2">{candidate.nickname || 'Игрок'}</div>
                <span className="badge">ур. {candidate.level || '—'} · ELO {candidate.elo || '—'}</span>
              </div>
              <div className="row" style={{ gap:8 }}>
                <button className="btn ghost" onClick={()=>openProfile(candidate.user_id)}>Профиль</button>
                <button className="btn danger" onClick={loadCandidate}>Отклонить</button>
                <button className="btn" onClick={inviteCandidate}>Пригласить</button>
              </div>
            </div>
          )}
          <div className="footer">
            <button className="btn ghost" onClick={()=>setView('home')}>Назад</button>
            <button className="btn" onClick={loadCandidate}>Обновить</button>
          </div>
        </div>
      )}

      {view==='profile' && candidate && (
        <div className="card">
          <div className="h2">{candidate.nickname}</div>
          <div className="row" style={{ gap:8, flexWrap:'wrap' }}>
            <span className="tag">ур. {candidate.level||'—'}</span>
            <span className="tag">ELO {candidate.elo||'—'}</span>
          </div>
          <div className="row" style={{ gap:8, marginTop:10 }}>
            <a className="btn" href={`https://www.faceit.com/ru/players/${encodeURIComponent(candidate.nickname||'')}`} target="_blank">Открыть Faceit</a>
            <button className="btn ghost" onClick={()=>alert('Добавить в друзья: откроем профиль; deeplink зависит от Faceit')}>Добавить в друзья</button>
          </div>
          <div className="footer">
            <button className="btn ghost" onClick={()=>setView('search')}>Назад</button>
          </div>
        </div>
      )}

      {view==='team' && (
        <TeamView teamId={team?.team_id} appUserId={appUserId} onBack={()=>setView('home')} />
      )}

      {view==='invitations' && (
        <InvitesView appUserId={appUserId} onBack={()=>setView('home')} />
      )}

      {view==='chats' && (
        <div className="card">
          <div className="h2">Чаты</div>
          <div className="empty">MVP: чаты будут подключены после создания команд.</div>
          <div className="footer"><button className="btn ghost" onClick={()=>setView('home')}>Назад</button></div>
        </div>
      )}
    </div>
  );
}

function TeamView({ teamId, appUserId, onBack }:{ teamId:string, appUserId:string, onBack:()=>void }) {
  const [ov, setOv] = useState<any>(null);
  useEffect(()=>{ if (teamId) fetch(`${API_URL}/teams/${teamId}`).then(r=>r.json()).then(setOv); }, [teamId]);
  if (!ov) return <div className="card"><div className="h2">Команда</div><div className="empty">Загрузка...</div></div>;
  return (
    <div className="card">
      <div className="h2">{ov.title}</div>
      <div className="row" style={{ gap:8, flexWrap:'wrap' }}>
        <span className="tag">ур. полоса: {ov.level_band_low}–{ov.level_band_high}</span>
      </div>
      <div style={{ marginTop:10 }}>
        {ov.members?.map((m:any)=> <div key={m.user_id} className="row" style={{ justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #253043' }}>
          <div>Игрок {m.user_id}</div><div className="badge">ур. {m.faceit_level||'—'}</div>
        </div>)}
      </div>
      <div className="footer"><button className="btn ghost" onClick={onBack}>Назад</button></div>
    </div>
  );
}

function InvitesView({ appUserId, onBack }:{ appUserId:string, onBack:()=>void }) {
  const [list, setList] = useState<any>({ incoming:[], outgoing:[] });
  const load = async () => {
    const res = await fetch(`${API_URL}/invitations`, { headers: { 'x-user-id': appUserId }});
    setList(await res.json());
  };
  useEffect(()=>{ load(); }, []);

  const respond = async (id:string, action:'accept'|'decline') => {
    await fetch(`${API_URL}/invitations/${id}/respond`, {
      method:'POST', headers:{ 'Content-Type':'application/json', 'x-user-id': appUserId }, body: JSON.stringify({ action })
    });
    await load();
  };

  return (
    <div className="card">
      <div className="h2">Инвайты</div>
      <div className="h2">Входящие</div>
      {list.incoming.length===0 && <div className="empty">Нет входящих</div>}
      {list.incoming.map((i:any)=>(
        <div key={i.id} className="row" style={{ justifyContent:'space-between', padding:'8px 0' }}>
          <div>Команда {i.team_id} · роль {i.role}</div>
          <div className="row" style={{ gap:6 }}>
            <button className="btn" onClick={()=>respond(i.id,'accept')}>Принять</button>
            <button className="btn danger" onClick={()=>respond(i.id,'decline')}>Отклонить</button>
          </div>
        </div>
      ))}
      <div className="h2">Исходящие</div>
      {list.outgoing.length===0 && <div className="empty">Нет исходящих</div>}
      {list.outgoing.map((i:any)=>(
        <div key={i.id} className="row" style={{ justifyContent:'space-between', padding:'8px 0' }}>
          <div>Команда {i.team_id} → user {i.to_user} · роль {i.role}</div>
          <span className="badge">{i.status}</span>
        </div>
      ))}
      <div className="footer"><button className="btn ghost" onClick={onBack}>Назад</button><button className="btn" onClick={load}>Обновить</button></div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
