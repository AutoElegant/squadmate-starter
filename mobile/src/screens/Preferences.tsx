import React, { useState } from 'react';
import { View, Text, Switch, ScrollView } from 'react-native';
import { H1, Button, Card } from '../components/Ui';

const maps = ['de_mirage','de_inferno','de_nuke','de_overpass','de_ancient','de_anubis'];

export default function Preferences({ navigation }: any) {
  const [roles, setRoles] = useState<{[k:string]:boolean}>({ IGL:true, Support:true, AWPer:false, Entry:false, Lurker:false });
  const [ct, setCt] = useState<any>(Object.fromEntries(maps.map(m=>[m,{A:true,B:false,Mid:true}])));

  return (
    <ScrollView style={{ padding:16 }}>
      <H1>Роли за T</H1>
      <Card>
        {Object.keys(roles).map(r => (
          <View key={r} style={{ flexDirection:'row', justifyContent:'space-between', marginVertical:6 }}>
            <Text style={{ color:'#fff' }}>{r}</Text>
            <Switch value={roles[r]} onValueChange={v => setRoles({...roles,[r]:v})} />
          </View>
        ))}
      </Card>

      <H1>Позиции за CT</H1>
      {maps.map(m => (
        <Card key={m}>
          <Text style={{ color:'#9fb' }}>{m}</Text>
          {['A','B','Mid'].map(p => (
            <View key={p} style={{ flexDirection:'row', justifyContent:'space-between', marginVertical:6 }}>
              <Text style={{ color:'#fff' }}>{p}</Text>
              <Switch value={ct[m][p]} onValueChange={v => setCt({...ct, [m]:{...ct[m],[p]:v}})} />
            </View>
          ))}
        </Card>
      ))}

      <Button title="Сохранить и искать" onPress={() => navigation.replace('Search', { roles: Object.keys(roles).filter(k=>roles[k]) })} />
    </ScrollView>
  );
}
