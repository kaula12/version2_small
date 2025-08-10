import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Animatable from 'react-native-animatable';

import { theme, spacing } from '../../constants/theme';

interface LoadingScreenProps {
  message?: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ 
  message = 'Loading...' 
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Animatable.View 
          animation="pulse" 
          iterationCount="infinite"
          style={styles.logoContainer}
        >
          <Text variant="headlineLarge" style={styles.logo}>
            📱
          </Text>
          <Text variant="headlineSmall" style={styles.appName}>
            Business Manager
          </Text>
        </Animatable.View>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator 
            size="large" 
            color={theme.colors.primary} 
            style={styles.spinner}
          />
          <Text variant="bodyMedium" style={styles.message}>
            {message}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logo: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  appName: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  spinner: {
    marginBottom: spacing.md,
  },
  message: {
    color: theme.colors.onSurfaceVariant,
    textAlign: 'center',
  },
});

export default LoadingScreen;

