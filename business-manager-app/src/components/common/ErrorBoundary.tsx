import React, { Component, ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';

import { theme, spacing } from '../../constants/theme';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // In a real app, you would log this to a crash reporting service
    // like Sentry, Crashlytics, etc.
  }

  handleRestart = () => {
    this.setState({ hasError: false, error: undefined });
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.content}>
            <Card style={styles.errorCard}>
              <Card.Content style={styles.cardContent}>
                <Text variant="headlineSmall" style={styles.title}>
                  😵 Oops! Something went wrong
                </Text>
                
                <Text variant="bodyMedium" style={styles.message}>
                  The app encountered an unexpected error. Don't worry, your data is safe!
                </Text>
                
                {__DEV__ && this.state.error && (
                  <View style={styles.errorDetails}>
                    <Text variant="bodySmall" style={styles.errorText}>
                      {this.state.error.message}
                    </Text>
                  </View>
                )}
                
                <Button
                  mode="contained"
                  onPress={this.handleRestart}
                  style={styles.restartButton}
                  icon="restart"
                >
                  Restart App
                </Button>
              </Card.Content>
            </Card>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  errorCard: {
    backgroundColor: theme.colors.surface,
  },
  cardContent: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    color: theme.colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  message: {
    textAlign: 'center',
    marginBottom: spacing.lg,
    color: theme.colors.onSurfaceVariant,
  },
  errorDetails: {
    backgroundColor: theme.colors.errorContainer,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.lg,
    width: '100%',
  },
  errorText: {
    color: theme.colors.onErrorContainer,
    fontFamily: 'monospace',
  },
  restartButton: {
    marginTop: spacing.md,
  },
});

export default ErrorBoundary;

