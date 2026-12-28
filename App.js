import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginView } from './src/views/LoginView';
import { OrdensServicoView } from './src/views/OrdensServicoView';
import { MapaView } from './src/views/MapaView';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0F172A', // Fundo Slate-900 para o cabeçalho
          },
          headerTintColor: '#FFFFFF', // Cor da seta de voltar e texto brancos
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
        }}
      >
        {/* Login sem cabeçalho */}
        <Stack.Screen 
          name="Login" 
          component={LoginView} 
          options={{ headerShown: false }} 
        />

        {/* Lista de OS sem cabeçalho nativo (o card do técnico já faz essa função) */}
        <Stack.Screen 
          name="OrdensServico" 
          component={OrdensServicoView} 
          options={{ headerShown: false }} 
        />

        {/* Mapa com o cabeçalho escuro e elegante */}
        <Stack.Screen 
          name="Mapa" 
          component={MapaView} 
          options={{ title: 'Localização da OS' }} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}