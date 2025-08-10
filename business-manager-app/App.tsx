import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import Toast from 'react-native-toast-message';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { I18nextProvider } from 'react-i18next';

// Services
import { supabase } from './src/services/supabase';
import { initializeOfflineDB } from './src/services/offlineStorage';
import { syncService } from './src/services/syncService';
import i18n from './src/services/i18n';

// Store
import { store, persistor } from './src/store';

// Navigation
import AppNavigator from './src/navigation/AppNavigator';

// Components
import LoadingScreen from './src/components/common/LoadingScreen';
import ErrorBoundary from './src/components/common/ErrorBoundary';

// Theme
import { theme } from './src/constants/theme';

// Types
import { Session } from '@supabase/supabase-js';

// Keep splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Initialize offline database
        await initializeOfflineDB();
        
        // Get initial session
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);

        // Start sync service if user is authenticated
        if (session) {
          syncService.startPeriodicSync();
        }

        // Listen for auth changes
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          setSession(session);
          
          if (session) {
            syncService.startPeriodicSync();
          } else {
            syncService.stopPeriodicSync();
          }
        });

        // Cleanup subscription on unmount
        return () => subscription.unsubscribe();
      } catch (error) {
        console.error('Error during app initialization:', error);
      } finally {
        setIsLoading(false);
        setIsReady(true);
      }
    }

    prepare();
  }, []);

  useEffect(() => {
    if (isReady) {
      // Hide splash screen when app is ready
      SplashScreen.hideAsync();
    }
  }, [isReady]);

  if (!isReady || isLoading) {
    return <LoadingScreen />;
  }

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ReduxProvider store={store}>
          <PersistGate loading={<LoadingScreen />} persistor={persistor}>
            <I18nextProvider i18n={i18n}>
              <PaperProvider theme={theme}>
                <NavigationContainer>
                  <StatusBar style="auto" />
                  <AppNavigator session={session} />
                  <Toast />
                </NavigationContainer>
              </PaperProvider>
            </I18nextProvider>
          </PersistGate>
        </ReduxProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

