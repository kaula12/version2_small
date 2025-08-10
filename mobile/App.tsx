import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import { Provider as ReduxProvider } from 'react-redux';
import Toast from 'react-native-toast-message';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Services
import { supabase } from './src/services/supabase';
import { initializeOfflineDB } from './src/services/offlineStorage';

// Store
import { store } from './src/store';

// Screens
import AuthScreen from './src/screens/auth/AuthScreen';
import OnboardingScreen from './src/screens/auth/OnboardingScreen';
import DashboardScreen from './src/screens/dashboard/DashboardScreen';
import QuickSaleScreen from './src/screens/pos/QuickSaleScreen';
import ProductCatalogScreen from './src/screens/inventory/ProductCatalogScreen';
import ShoppingListScannerScreen from './src/screens/pos/ShoppingListScannerScreen';

// Theme
import { theme } from './src/constants/theme';

// Types
import { Session } from '@supabase/supabase-js';

const Stack = createStackNavigator();

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    // Initialize offline database
    initializeOfflineDB().catch(console.error);

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isLoading) {
    // You can replace this with a proper loading screen
    return null;
  }

  return (
    <SafeAreaProvider>
      <ReduxProvider store={store}>
        <PaperProvider theme={theme}>
          <NavigationContainer>
            <StatusBar style="auto" />
            <Stack.Navigator
              screenOptions={{
                headerShown: false,
                gestureEnabled: true,
              }}
            >
              {!session ? (
                // Auth screens
                <Stack.Screen name="Auth" component={AuthScreen} />
              ) : !hasCompletedOnboarding ? (
                // Onboarding screens
                <Stack.Screen name="Onboarding" component={OnboardingScreen} />
              ) : (
                // Main app screens
                <>
                  <Stack.Screen name="Dashboard" component={DashboardScreen} />
                  <Stack.Screen 
                    name="QuickSale" 
                    component={QuickSaleScreen}
                    options={{
                      headerShown: true,
                      title: 'Quick Sale',
                      headerStyle: {
                        backgroundColor: theme.colors.primary,
                      },
                      headerTintColor: theme.colors.onPrimary,
                    }}
                  />
                  <Stack.Screen 
                    name="ProductCatalog" 
                    component={ProductCatalogScreen}
                    options={{
                      headerShown: true,
                      title: 'Products',
                      headerStyle: {
                        backgroundColor: theme.colors.primary,
                      },
                      headerTintColor: theme.colors.onPrimary,
                    }}
                  />
                  <Stack.Screen 
                    name="ShoppingListScanner" 
                    component={ShoppingListScannerScreen}
                    options={{
                      headerShown: true,
                      title: 'Scan Shopping List',
                      headerStyle: {
                        backgroundColor: theme.colors.primary,
                      },
                      headerTintColor: theme.colors.onPrimary,
                    }}
                  />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
          <Toast />
        </PaperProvider>
      </ReduxProvider>
    </SafeAreaProvider>
  );
}

