import React from 'react';
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import Categories from '../src/screen/Categories';
import Home from '../src/screen/Home';
import Charade from '../src/screen/Charade';
import Ranking from '../src/screen/Ranking';
import Force from '../src/screen/Force';

// 🔹 Definição dos nomes das telas para que o TypeScript reconheça
type RootStackParamList = {
  Categories: undefined;
  Home: undefined;
  Charade: undefined;
  Ranking: undefined;
  Force: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="Categories" screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Categories" component={Categories} />
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Ranking" component={Ranking} />
      <Stack.Screen name="Charade" component={Charade} />
      <Stack.Screen name="Force" component={Force} />

    </Stack.Navigator>
  );
};

export default AppNavigator;
