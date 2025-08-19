import React from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';

export const H1 = ({children}:{children:React.ReactNode}) => <Text style={s.h1}>{children}</Text>;
export const Button = ({title,onPress}:{title:string;onPress:()=>void}) => (
  <TouchableOpacity style={s.btn} onPress={onPress}><Text style={s.btnText}>{title}</Text></TouchableOpacity>
);
export const Card = ({children}:{children:React.ReactNode}) => <View style={s.card}>{children}</View>;

const s = StyleSheet.create({
  h1:{ color:'#fff', fontSize:22, fontWeight:'700', marginBottom:12 },
  btn:{ backgroundColor:'#ff7a00', padding:12, borderRadius:10, alignItems:'center', marginVertical:6 },
  btnText:{ color:'#0b0d11', fontWeight:'700' },
  card:{ backgroundColor:'#141821', padding:14, borderRadius:12, marginVertical:8 }
});
