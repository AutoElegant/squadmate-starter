import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { H1, Button, Card } from '../components/Ui';

export default function Chat({ route }: any) {
  const [text, setText] = useState('');
  return (
    <View style={{ padding:16 }}>
      <H1>{route.params?.title || 'Чат'}</H1>
      <Card>
        <TextInput placeholder="Сообщение…" placeholderTextColor="#888" value={text} onChangeText={setText} style={{ color:'#fff' }} />
        <Button title="Отправить" onPress={()=>setText('')} />
      </Card>
    </View>
  );
}
