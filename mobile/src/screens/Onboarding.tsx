import React from 'react';
import { View } from 'react-native';
import { H1, Button, Card } from '../components/Ui';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

export default function Onboarding({ navigation }: NativeStackScreenProps<any>) {
  return (
    <View style={{ padding:16 }}>
      <H1>Войти через Faceit</H1>
      <Card>
        <Button title="Авторизоваться (заглушка)" onPress={() => navigation.replace('Preferences')} />
      </Card>
    </View>
  );
}
