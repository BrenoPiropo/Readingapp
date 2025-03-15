import React from 'react';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import AppNavigator from './appNavigator'; // Importando AppNavigator
import { ScoreProvider } from '../src/context/ScoreContext'; // Importa o contexto

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#060707',
  },
};

const IndexScreen = () => (
  <PaperProvider theme={theme}>
    {/* Envolva o AppNavigator com o ScoreProvider */}
    <ScoreProvider>
      <AppNavigator /> {/* Apenas o AppNavigator aqui */}
    </ScoreProvider>
  </PaperProvider>
);

export default IndexScreen;
