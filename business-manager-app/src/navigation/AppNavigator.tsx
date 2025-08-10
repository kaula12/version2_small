import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Screens
import AuthScreen from '../screens/auth/AuthScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import QuickSaleScreen from '../screens/pos/QuickSaleScreen';
import ShoppingListScannerScreen from '../screens/pos/ShoppingListScannerScreen';
import ProductCatalogScreen from '../screens/inventory/ProductCatalogScreen';
import AddProductScreen from '../screens/inventory/AddProductScreen';
import CustomersScreen from '../screens/customers/CustomersScreen';
import AddCustomerScreen from '../screens/customers/AddCustomerScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import ExpensesScreen from '../screens/expenses/ExpensesScreen';
import AddExpenseScreen from '../screens/expenses/AddExpenseScreen';

// Store
import { RootState } from '../store';
import { fetchUserProfile } from '../store/slices/authSlice';
import { fetchBusinessProfile } from '../store/slices/businessSlice';

// Theme
import { theme } from '../constants/theme';

// Types
import { Session } from '@supabase/supabase-js';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

interface AppNavigatorProps {
  session: Session | null;
}

// Bottom Tab Navigator
const TabNavigator = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;

          switch (route.name) {
            case 'Dashboard':
              iconName = focused ? 'view-dashboard' : 'view-dashboard-outline';
              break;
            case 'POS':
              iconName = focused ? 'cash-register' : 'cash-register';
              break;
            case 'Products':
              iconName = focused ? 'package-variant' : 'package-variant-closed';
              break;
            case 'Customers':
              iconName = focused ? 'account-group' : 'account-group-outline';
              break;
            case 'Reports':
              iconName = focused ? 'chart-line' : 'chart-line-variant';
              break;
            default:
              iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ tabBarLabel: t('dashboard.title') }}
      />
      <Tab.Screen 
        name="POS" 
        component={QuickSaleScreen}
        options={{ tabBarLabel: t('pos.quickSale') }}
      />
      <Tab.Screen 
        name="Products" 
        component={ProductCatalogScreen}
        options={{ tabBarLabel: t('products.title') }}
      />
      <Tab.Screen 
        name="Customers" 
        component={CustomersScreen}
        options={{ tabBarLabel: t('customers.title') }}
      />
      <Tab.Screen 
        name="Reports" 
        component={ReportsScreen}
        options={{ tabBarLabel: t('reports.title') }}
      />
    </Tab.Navigator>
  );
};

// Main Stack Navigator
const MainStackNavigator = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.primary,
        },
        headerTintColor: theme.colors.onPrimary,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen 
        name="MainTabs" 
        component={TabNavigator}
        options={{ headerShown: false }}
      />
      
      {/* POS Screens */}
      <Stack.Screen 
        name="ShoppingListScanner" 
        component={ShoppingListScannerScreen}
        options={{ 
          title: t('scanner.title'),
          headerBackTitleVisible: false,
        }}
      />
      
      {/* Product Screens */}
      <Stack.Screen 
        name="AddProduct" 
        component={AddProductScreen}
        options={{ 
          title: t('products.addProduct'),
          headerBackTitleVisible: false,
        }}
      />
      
      {/* Customer Screens */}
      <Stack.Screen 
        name="AddCustomer" 
        component={AddCustomerScreen}
        options={{ 
          title: t('customers.addCustomer'),
          headerBackTitleVisible: false,
        }}
      />
      
      {/* Expense Screens */}
      <Stack.Screen 
        name="Expenses" 
        component={ExpensesScreen}
        options={{ 
          title: 'Expenses',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="AddExpense" 
        component={AddExpenseScreen}
        options={{ 
          title: 'Add Expense',
          headerBackTitleVisible: false,
        }}
      />
      
      {/* Settings */}
      <Stack.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{ 
          title: t('settings.title'),
          headerBackTitleVisible: false,
        }}
      />
    </Stack.Navigator>
  );
};

// App Navigator
const AppNavigator: React.FC<AppNavigatorProps> = ({ session }) => {
  const dispatch = useDispatch();
  const { hasCompletedOnboarding } = useSelector((state: RootState) => state.auth);
  const { currentBusiness } = useSelector((state: RootState) => state.business);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      if (session?.user) {
        try {
          // Fetch user profile
          await dispatch(fetchUserProfile(session.user.id));
          
          // Fetch business profile
          await dispatch(fetchBusinessProfile(session.user.id));
          
        } catch (error) {
          console.error('Error initializing app:', error);
        }
      }
      setIsInitializing(false);
    };

    initializeApp();
  }, [session, dispatch]);

  if (isInitializing) {
    return null; // Or a loading screen
  }

  if (!session) {
    // User is not authenticated
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Auth" component={AuthScreen} />
      </Stack.Navigator>
    );
  }

  if (!hasCompletedOnboarding || !currentBusiness) {
    // User needs to complete onboarding
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
      </Stack.Navigator>
    );
  }

  // User is authenticated and onboarded
  return <MainStackNavigator />;
};

export default AppNavigator;

