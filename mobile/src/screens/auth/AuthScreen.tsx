import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  Divider,
  ActivityIndicator,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import Toast from 'react-native-toast-message';

// Store
import { signIn, signUp, selectAuthLoading, selectAuthError, clearError } from '../../store/slices/authSlice';
import { AppDispatch } from '../../store';

// Theme
import { theme, spacing, shadows } from '../../constants/theme';

const AuthScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const isLoading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);

  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (error) {
      dispatch(clearError());
    }
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.password) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please fill in all required fields.',
      });
      return;
    }

    if (isSignUp && !formData.fullName) {
      Toast.show({
        type: 'error',
        text1: 'Missing Information',
        text2: 'Please enter your full name.',
      });
      return;
    }

    try {
      if (isSignUp) {
        await dispatch(signUp({
          email: formData.email,
          password: formData.password,
          fullName: formData.fullName,
          phone: formData.phone,
        })).unwrap();
        
        Toast.show({
          type: 'success',
          text1: 'Account Created!',
          text2: 'Please check your email to verify your account.',
        });
      } else {
        await dispatch(signIn({
          email: formData.email,
          password: formData.password,
        })).unwrap();
        
        Toast.show({
          type: 'success',
          text1: 'Welcome Back!',
          text2: 'Successfully signed in.',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Authentication Failed',
        text2: error || 'Please try again.',
      });
    }
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    dispatch(clearError());
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <Text variant="headlineLarge" style={styles.title}>
              Business Manager
            </Text>
            <Text variant="bodyLarge" style={styles.subtitle}>
              Your all-in-one solution for small business management
            </Text>
          </View>

          {/* Auth Form */}
          <Card style={styles.formCard}>
            <Card.Content>
              <Text variant="headlineSmall" style={styles.formTitle}>
                {isSignUp ? 'Create Account' : 'Welcome Back'}
              </Text>
              
              {isSignUp && (
                <TextInput
                  label="Full Name"
                  value={formData.fullName}
                  onChangeText={(value) => handleInputChange('fullName', value)}
                  mode="outlined"
                  style={styles.input}
                  autoCapitalize="words"
                  autoComplete="name"
                />
              )}

              <TextInput
                label="Email"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                mode="outlined"
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />

              <TextInput
                label="Password"
                value={formData.password}
                onChangeText={(value) => handleInputChange('password', value)}
                mode="outlined"
                style={styles.input}
                secureTextEntry
                autoComplete="password"
              />

              {isSignUp && (
                <TextInput
                  label="Phone Number (Optional)"
                  value={formData.phone}
                  onChangeText={(value) => handleInputChange('phone', value)}
                  mode="outlined"
                  style={styles.input}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  placeholder="+254 700 000 000"
                />
              )}

              <Button
                mode="contained"
                onPress={handleSubmit}
                style={styles.submitButton}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="white" />
                ) : (
                  isSignUp ? 'Create Account' : 'Sign In'
                )}
              </Button>

              <Divider style={styles.divider} />

              <Button
                mode="text"
                onPress={toggleMode}
                style={styles.toggleButton}
              >
                {isSignUp 
                  ? 'Already have an account? Sign In' 
                  : "Don't have an account? Sign Up"
                }
              </Button>
            </Card.Content>
          </Card>

          {/* Features */}
          <View style={styles.features}>
            <Text variant="titleMedium" style={styles.featuresTitle}>
              Why Choose Business Manager?
            </Text>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📱</Text>
              <Text style={styles.featureText}>Offline-first POS system</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>💰</Text>
              <Text style={styles.featureText}>M-Pesa integration & SMS parsing</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📊</Text>
              <Text style={styles.featureText}>Real-time inventory tracking</Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📋</Text>
              <Text style={styles.featureText}>Smart shopping list scanner</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.lg,
  },
  title: {
    color: theme.colors.primary,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: spacing.md,
  },
  formCard: {
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  formTitle: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: theme.colors.primary,
  },
  input: {
    marginBottom: spacing.md,
  },
  submitButton: {
    marginTop: spacing.sm,
    paddingVertical: spacing.xs,
  },
  divider: {
    marginVertical: spacing.lg,
  },
  toggleButton: {
    marginTop: spacing.sm,
  },
  features: {
    marginTop: spacing.lg,
  },
  featuresTitle: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: theme.colors.primary,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  featureText: {
    flex: 1,
    fontSize: 16,
    color: theme.colors.onSurface,
  },
});

export default AuthScreen;

