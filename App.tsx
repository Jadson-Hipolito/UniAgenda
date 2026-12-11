import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import AppNavigator from './src/navigation/AppNavigator';
import { seedDatabase } from './src/database/seed';

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
        await seedDatabase();
        setReady(true);
      } catch (error) {
        console.error('Erro ao inicializar o banco:', error);
      }
    }

    initialize();
  }, []);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}