
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';

import AppNavigator from './src/navigation/AppNavigator';
import { seedDatabase } from './src/database/seed';

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function initialize() {
      try {
        await seedDatabase();
        setReady(true);
      } catch (error) {
        console.error('Erro ao inicializar o banco:', error);
        setError(true);
      }
    }

    initialize();
  }, []);

  if (error) {
    return (
      <View style={styles.container}>
        <Text>Não foi possível inicializar o banco de dados.</Text>
      </View>
    );
  }

  if (!ready) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loading}>Carregando UniAgenda...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loading: {
    marginTop: 12,
    color: '#6366F1',
  },
});
