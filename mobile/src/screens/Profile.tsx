import React, { useEffect, useState } from 'react';
import { View, Text, Linking } from 'react-native';
import { H1, Button, Card } from '../components/Ui';
import { API_URL } from '../config';

export default function Profile({ route }: any) {
  const { user_id } = route.params;
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetch(`${API_URL}/profiles/${user_id}`).then(r=>r.json()).then(setProfile);
  }, [user_id]);

  if (!profile) return <View style={{padding:16}}><Text style={{color:'#fff'}}>Загрузка…</Text></View>;

  const faceitProfile = `https://www.faceit.com/ru/players/${encodeURIComponent(profile.nickname||'player')}`;
  return (
    <View style={{ padding:16 }}>
      <H1>{profile.nickname}</H1>
      <Card>
        <Text style={{ color:'#fff' }}>Уровень {profile.level}</Text>
        <Text style={{ color:'#fff' }}>K/D {profile.stats?.kdr} · Winrate {profile.stats?.winrate}%</Text>
        <Button title="Открыть профиль Faceit" onPress={() => Linking.openURL(faceitProfile)} />
        {/* TODO: Deeplink добавить в друзья, если будет поддержка */}
      </Card>
    </View>
  );
}
