import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { H1, Button, Card } from '../components/Ui';
import { API_URL } from '../config';

export default function Search({ route, navigation }: any) {
  const [candidate, setCandidate] = useState<any>(null);
  const roles = route.params?.roles || [];

  async function load() {
    const res = await fetch(`${API_URL}/search/candidates?roles=${roles.join(',')}`);
    const data = await res.json();
    setCandidate(data.candidates[0]);
  }

  useEffect(() => { load(); }, []);

  if (!candidate) return <View style={{padding:16}}><Text style={{color:'#fff'}}>Загрузка…</Text></View>;

  return (
    <View style={{ padding:16 }}>
      <H1>Кандидат</H1>
      <Card>
        <Text style={{ color:'#fff', fontSize:18, fontWeight:'700' }}>{candidate.nickname}</Text>
        <Text style={{ color:'#aaa' }}>Уровень {candidate.level} · ELO {candidate.elo}</Text>
        <View style={{ flexDirection:'row', gap:8, marginTop:10 }}>
          <Button title="Профиль" onPress={() => navigation.navigate('Profile', { user_id: candidate.user_id })} />
        </View>
      </Card>

      <View style={{ flexDirection:'row', justifyContent:'space-between', marginTop:8 }}>
        <TouchableOpacity style={{ flex:1, marginRight:8 }}><Button title="Отклонить" onPress={load} /></TouchableOpacity>
        <TouchableOpacity style={{ flex:1, marginLeft:8 }}><Button title="Пригласить" onPress={() => { /* TODO: invite */ load(); }} /></TouchableOpacity>
      </View>
    </View>
  );
}
