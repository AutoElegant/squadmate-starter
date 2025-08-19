import React from 'react';
import { View } from 'react-native';
import { H1, Button } from '../components/Ui';

export default function Chats({ navigation }: any) {
  return (
    <View style={{ padding:16 }}>
      <H1>Чаты</H1>
      <Button title="Открыть пример чата" onPress={()=>navigation.navigate('Chat', { id:'c1', title:'Команда' })} />
    </View>
  );
}
