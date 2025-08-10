import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
  Image,
} from 'react-native';
import {
  Button,
  Card,
  Text,
  Chip,
  List,
  ActivityIndicator,
  FAB,
  Surface,
  IconButton,
  Divider,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

// Services
import { ocrService, ShoppingListItem, StockCheckResult } from '../../services/ocrService';
import { getOfflineData } from '../../services/offlineStorage';

// Theme
import { theme, spacing, shadows } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface ShoppingListScannerScreenProps {
  navigation: any;
  route: any;
}

const ShoppingListScannerScreen: React.FC<ShoppingListScannerScreenProps> = ({
  navigation,
  route,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extractedItems, setExtractedItems] = useState<ShoppingListItem[]>([]);
  const [stockResults, setStockResults] = useState<StockCheckResult[]>([]);
  const [isCheckingStock, setIsCheckingStock] = useState(false);

  const businessId = route.params?.businessId || 'demo-business-id';

  // Handle image capture from camera
  const handleCaptureImage = async () => {
    try {
      setIsProcessing(true);
      const imageUri = await ocrService.captureImage();
      
      if (imageUri) {
        setCapturedImage(imageUri);
        await processShoppingList(imageUri);
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to capture image. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle image selection from gallery
  const handlePickImage = async () => {
    try {
      setIsProcessing(true);
      const imageUri = await ocrService.pickImage();
      
      if (imageUri) {
        setCapturedImage(imageUri);
        await processShoppingList(imageUri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to select image. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Process shopping list image with OCR
  const processShoppingList = async (imageUri: string) => {
    try {
      setIsProcessing(true);
      
      // Extract items from image using OCR
      const items = await ocrService.processShoppingList(imageUri);
      setExtractedItems(items);
      
      if (items.length > 0) {
        Toast.show({
          type: 'success',
          text1: 'Success!',
          text2: `Found ${items.length} items in the shopping list`,
        });
        
        // Automatically check stock availability
        await checkStockAvailability(items);
      } else {
        Toast.show({
          type: 'info',
          text1: 'No Items Found',
          text2: 'Could not extract items from the image. Please try again.',
        });
      }
    } catch (error) {
      console.error('Error processing shopping list:', error);
      Toast.show({
        type: 'error',
        text1: 'Processing Failed',
        text2: 'Could not process the shopping list. Please try again.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Check stock availability for extracted items
  const checkStockAvailability = async (items: ShoppingListItem[]) => {
    try {
      setIsCheckingStock(true);
      
      // Check stock availability using OCR service
      const results = await ocrService.checkStockAvailability(items, businessId);
      setStockResults(results);
      
      // Show summary
      const inStockCount = results.filter(r => r.inStock).length;
      const outOfStockCount = results.length - inStockCount;
      
      Toast.show({
        type: 'info',
        text1: 'Stock Check Complete',
        text2: `${inStockCount} in stock, ${outOfStockCount} out of stock`,
      });
    } catch (error) {
      console.error('Error checking stock:', error);
      Toast.show({
        type: 'error',
        text1: 'Stock Check Failed',
        text2: 'Could not check stock availability.',
      });
    } finally {
      setIsCheckingStock(false);
    }
  };

  // Get stock status color
  const getStockStatusColor = (inStock: boolean, quantity: number) => {
    if (!inStock) return theme.colors.error;
    if (quantity < 10) return theme.colors.warning;
    return theme.colors.success;
  };

  // Get stock status text
  const getStockStatusText = (inStock: boolean, quantity: number) => {
    if (!inStock) return 'Out of Stock';
    if (quantity < 10) return `Low Stock (${quantity})`;
    return `In Stock (${quantity})`;
  };

  // Handle creating sale from available items
  const handleCreateSale = () => {
    const availableItems = stockResults.filter(r => r.inStock);
    
    if (availableItems.length === 0) {
      Alert.alert(
        'No Items Available',
        'None of the items from the shopping list are currently in stock.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Navigate to POS with pre-selected items
    navigation.navigate('QuickSale', {
      preSelectedItems: availableItems.map(r => ({
        productId: `product-${r.item.name.toLowerCase().replace(/\s+/g, '-')}`,
        name: r.item.name,
        quantity: Math.min(r.item.quantity, r.availableQuantity),
        price: 0, // Would be fetched from product data
      })),
    });
  };

  // Reset scanner
  const handleReset = () => {
    setCapturedImage(null);
    setExtractedItems([]);
    setStockResults([]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Instructions Card */}
        {!capturedImage && (
          <Card style={styles.instructionsCard}>
            <Card.Content>
              <Text variant="headlineSmall" style={styles.instructionsTitle}>
                📋 Scan Shopping List
              </Text>
              <Text variant="bodyMedium" style={styles.instructionsText}>
                Take a photo of your customer's shopping list or select an image from your gallery. 
                We'll extract the items and check your stock availability instantly!
              </Text>
            </Card.Content>
          </Card>
        )}

        {/* Captured Image */}
        {capturedImage && (
          <Card style={styles.imageCard}>
            <Card.Content>
              <View style={styles.imageHeader}>
                <Text variant="titleMedium">Captured Shopping List</Text>
                <IconButton
                  icon="close"
                  size={20}
                  onPress={handleReset}
                />
              </View>
              <Image source={{ uri: capturedImage }} style={styles.capturedImage} />
            </Card.Content>
          </Card>
        )}

        {/* Processing Indicator */}
        {isProcessing && (
          <Card style={styles.processingCard}>
            <Card.Content style={styles.processingContent}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text variant="bodyLarge" style={styles.processingText}>
                Processing shopping list...
              </Text>
              <Text variant="bodySmall" style={styles.processingSubtext}>
                Extracting items using OCR technology
              </Text>
            </Card.Content>
          </Card>
        )}

        {/* Extracted Items */}
        {extractedItems.length > 0 && (
          <Card style={styles.itemsCard}>
            <Card.Content>
              <View style={styles.itemsHeader}>
                <Text variant="titleMedium">
                  📝 Extracted Items ({extractedItems.length})
                </Text>
                {isCheckingStock && (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                )}
              </View>
              
              {extractedItems.map((item, index) => (
                <View key={index}>
                  <List.Item
                    title={item.name}
                    description={`${item.quantity} ${item.unit}`}
                    left={(props) => (
                      <List.Icon {...props} icon="package-variant" />
                    )}
                    right={() => (
                      <Chip
                        mode="outlined"
                        compact
                        style={{
                          backgroundColor: `${theme.colors.primary}20`,
                        }}
                      >
                        {Math.round(item.confidence * 100)}%
                      </Chip>
                    )}
                  />
                  {index < extractedItems.length - 1 && <Divider />}
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Stock Results */}
        {stockResults.length > 0 && (
          <Card style={styles.stockCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.stockTitle}>
                📦 Stock Availability
              </Text>
              
              {stockResults.map((result, index) => (
                <View key={index}>
                  <List.Item
                    title={result.item.name}
                    description={`Requested: ${result.item.quantity} ${result.item.unit}`}
                    left={(props) => (
                      <List.Icon 
                        {...props} 
                        icon={result.inStock ? "check-circle" : "alert-circle"}
                        color={getStockStatusColor(result.inStock, result.availableQuantity)}
                      />
                    )}
                    right={() => (
                      <View style={styles.stockStatus}>
                        <Chip
                          mode="flat"
                          compact
                          style={{
                            backgroundColor: getStockStatusColor(result.inStock, result.availableQuantity),
                          }}
                          textStyle={{ color: 'white', fontSize: 12 }}
                        >
                          {getStockStatusText(result.inStock, result.availableQuantity)}
                        </Chip>
                      </View>
                    )}
                  />
                  {index < stockResults.length - 1 && <Divider />}
                </View>
              ))}

              {/* Summary */}
              <Surface style={styles.summary}>
                <View style={styles.summaryRow}>
                  <Text variant="bodyMedium">
                    ✅ In Stock: {stockResults.filter(r => r.inStock).length}
                  </Text>
                  <Text variant="bodyMedium">
                    ❌ Out of Stock: {stockResults.filter(r => !r.inStock).length}
                  </Text>
                </View>
              </Surface>
            </Card.Content>
          </Card>
        )}

        {/* Action Buttons */}
        {stockResults.length > 0 && (
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={handleCreateSale}
              style={styles.createSaleButton}
              disabled={stockResults.filter(r => r.inStock).length === 0}
            >
              Create Sale ({stockResults.filter(r => r.inStock).length} items)
            </Button>
            
            <Button
              mode="outlined"
              onPress={handleReset}
              style={styles.resetButton}
            >
              Scan Another List
            </Button>
          </View>
        )}
      </ScrollView>

      {/* Floating Action Buttons */}
      {!capturedImage && (
        <View style={styles.fabContainer}>
          <FAB
            icon="camera"
            label="Camera"
            onPress={handleCaptureImage}
            style={[styles.fab, styles.cameraFab]}
            disabled={isProcessing}
          />
          <FAB
            icon="image"
            label="Gallery"
            onPress={handlePickImage}
            style={[styles.fab, styles.galleryFab]}
            disabled={isProcessing}
          />
        </View>
      )}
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
  instructionsCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  instructionsTitle: {
    marginBottom: spacing.sm,
    color: theme.colors.primary,
  },
  instructionsText: {
    lineHeight: 22,
    color: theme.colors.onSurfaceVariant,
  },
  imageCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  imageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  capturedImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  processingCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  processingContent: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  processingText: {
    marginTop: spacing.md,
    color: theme.colors.primary,
  },
  processingSubtext: {
    marginTop: spacing.xs,
    color: theme.colors.onSurfaceVariant,
  },
  itemsCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  itemsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  stockCard: {
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  stockTitle: {
    marginBottom: spacing.sm,
    color: theme.colors.primary,
  },
  stockStatus: {
    alignItems: 'flex-end',
  },
  summary: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: 8,
    backgroundColor: theme.colors.surfaceVariant,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButtons: {
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  createSaleButton: {
    marginBottom: spacing.sm,
  },
  resetButton: {
    marginBottom: spacing.sm,
  },
  fabContainer: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    flexDirection: 'column',
  },
  fab: {
    marginBottom: spacing.sm,
  },
  cameraFab: {
    backgroundColor: theme.colors.primary,
  },
  galleryFab: {
    backgroundColor: theme.colors.secondary,
  },
});

export default ShoppingListScannerScreen;

