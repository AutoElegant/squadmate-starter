import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { H1, Card } from '../components/Ui';
import { API_URL } from '../config';

export default function Team() {
  const [team, setTeam] = useState<any>(null);

  useEffect(() => { fetch(`${API_URL}/teams/t1`).then(r=>r.json()).then(setTeam); }, []);

  if (!team) return <View style={{padding:16}}><Text style={{color:'#fff'}}>Загрузка…</Text></View>;

  return (
    <View style={{ padding:16 }}>
      <H1>Команда: {team.title}</H1>
      <Card>
        <Text style={{ color:'#fff' }}>Уровневая полоса: {team.level_band_low}–{team.level_band_high}</Text>
        {team.members?.map((m:any)=> <Text key={m.user_id} style={{ color:'#9cf' }}>{m.user_id} · ур. {m.level}</Text>)}
      </Card>
    </View>
  );
}
