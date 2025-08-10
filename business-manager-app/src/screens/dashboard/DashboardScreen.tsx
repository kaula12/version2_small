import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, Card, FAB } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { theme, spacing } from '../../constants/theme';

const DashboardScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text variant="headlineMedium" style={styles.title}>
          📊 Dashboard
        </Text>
        
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">Today's Sales</Text>
            <Text variant="headlineSmall" style={styles.salesAmount}>
              KES 12,450
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">🛒 Shopping List Scanner</Text>
            <Text variant="bodyMedium" style={styles.cardDescription}>
              Scan customer shopping lists and check stock availability instantly
            </Text>
          </Card.Content>
        </Card>

        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleMedium">📦 Low Stock Items</Text>
            <Text variant="bodyMedium">5 items need restocking</Text>
          </Card.Content>
        </Card>
      </ScrollView>

      <FAB
        icon="qrcode-scan"
        label="Scan Shopping List"
        onPress={() => navigation.navigate('ShoppingListScanner' as never)}
        style={styles.fab}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
    padding: spacing.md,
  },
  title: {
    marginBottom: spacing.lg,
    color: theme.colors.primary,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardDescription: {
    marginTop: spacing.xs,
    color: theme.colors.onSurfaceVariant,
  },
  salesAmount: {
    color: theme.colors.success,
    marginTop: spacing.xs,
  },
  fab: {
    position: 'absolute',
    margin: spacing.md,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});

export default DashboardScreen;

