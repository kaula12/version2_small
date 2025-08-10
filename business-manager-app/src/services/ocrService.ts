import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { saveOfflineData, getOfflineData, searchProducts } from './offlineStorage';

// OCR Service for processing shopping lists and receipts
export class OCRService {
  private static instance: OCRService;

  public static getInstance(): OCRService {
    if (!OCRService.instance) {
      OCRService.instance = new OCRService();
    }
    return OCRService.instance;
  }

  // Request camera permissions
  async requestCameraPermissions(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'Please enable camera access to scan shopping lists and receipts.',
          [{ text: 'OK' }]
        );
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error requesting camera permissions:', error);
      return false;
    }
  }

  // Request media library permissions
  async requestMediaLibraryPermissions(): Promise<boolean> {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Gallery Permission Required',
          'Please enable gallery access to select images.',
          [{ text: 'OK' }]
        );
        return false;
      }
      return true;
    } catch (error) {
      console.error('Error requesting media library permissions:', error);
      return false;
    }
  }

  // Capture image from camera
  async captureImage(): Promise<string | null> {
    try {
      const hasPermission = await this.requestCameraPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image. Please try again.');
      return null;
    }
  }

  // Pick image from gallery
  async pickImage(): Promise<string | null> {
    try {
      const hasPermission = await this.requestMediaLibraryPermissions();
      if (!hasPermission) return null;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        return result.assets[0].uri;
      }
      return null;
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
      return null;
    }
  }

  // Process shopping list image and extract items
  async processShoppingList(imageUri: string, businessId: string): Promise<ShoppingListItem[]> {
    try {
      // In a real implementation, you would use:
      // - Google ML Kit Text Recognition
      // - AWS Textract
      // - Azure Computer Vision
      // - Custom ML model
      
      // For now, we'll simulate OCR processing
      const extractedText = await this.simulateOCR(imageUri);
      const items = this.parseShoppingListText(extractedText);
      
      // Save shopping list to offline storage
      await saveOfflineData('shopping_lists', {
        business_id: businessId,
        image_url: imageUri,
        extracted_text: extractedText,
        items: JSON.stringify(items),
        status: 'processed',
        confidence_score: 0.85,
      });

      return items;
    } catch (error) {
      console.error('Error processing shopping list:', error);
      throw new Error('Failed to process shopping list. Please try again.');
    }
  }

  // Process receipt image and extract expense data
  async processReceipt(imageUri: string): Promise<ReceiptData> {
    try {
      // Simulate receipt OCR processing
      const extractedText = await this.simulateOCR(imageUri);
      return this.parseReceiptText(extractedText);
    } catch (error) {
      console.error('Error processing receipt:', error);
      throw new Error('Failed to process receipt. Please try again.');
    }
  }

  // Simulate OCR processing (replace with actual OCR implementation)
  private async simulateOCR(imageUri: string): Promise<string> {
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return simulated extracted text based on image type
    // In real implementation, this would call actual OCR service
    const sampleTexts = [
      `Shopping List:
- 2kg Rice
- 1 liter Cooking Oil
- 500g Sugar
- 1kg Wheat Flour
- 2 packets Salt
- 1 bottle Tomato Sauce
- 3kg Potatoes
- 1kg Onions
- 500g Carrots
- 1 packet Tea Leaves`,
      
      `Hardware Store List:
- 10 pieces 4 inch nails
- 2 meters PVC pipe
- 1 hammer
- 3 light bulbs 60W
- 1 roll electrical wire
- 2 door hinges
- 1 padlock
- 5 screws 2 inch
- 1 measuring tape
- 2 paint brushes`,
      
      `Pharmacy Items:
- Panadol tablets
- Cough syrup
- Bandages
- Cotton wool
- Antiseptic
- Vitamin C tablets
- First aid kit
- Thermometer
- Hand sanitizer
- Face masks`,
    ];
    
    return sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
  }

  // Parse shopping list text into structured items
  private parseShoppingListText(text: string): ShoppingListItem[] {
    const items: ShoppingListItem[] = [];
    const lines = text.split('\n').filter(line => line.trim());

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.toLowerCase().includes('shopping list') || 
          trimmedLine.toLowerCase().includes('hardware store') ||
          trimmedLine.toLowerCase().includes('pharmacy items')) continue;

      // Extract quantity and item name using regex
      const match = trimmedLine.match(/^[-•*]?\s*(\d+(?:\.\d+)?)\s*(\w+)?\s+(.+)$/i);
      
      if (match) {
        const [, quantity, unit, name] = match;
        items.push({
          name: name.trim(),
          quantity: parseFloat(quantity),
          unit: unit || 'pcs',
          confidence: 0.85 + Math.random() * 0.1, // Simulated confidence score
        });
      } else {
        // Fallback: treat as item name with quantity 1
        const cleanName = trimmedLine.replace(/^[-•*]\s*/, '').trim();
        if (cleanName) {
          items.push({
            name: cleanName,
            quantity: 1,
            unit: 'pcs',
            confidence: 0.70 + Math.random() * 0.1,
          });
        }
      }
    }

    return items;
  }

  // Parse receipt text into structured expense data
  private parseReceiptText(text: string): ReceiptData {
    const lines = text.split('\n').filter(line => line.trim());
    
    // Extract total amount (look for patterns like "Total: 1,250.00" or "TOTAL KSH 1250")
    let totalAmount = 0;
    let merchantName = '';
    let date = new Date().toISOString().split('T')[0];
    const items: ReceiptItem[] = [];
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // Extract total amount
      const totalMatch = trimmedLine.match(/(?:total|amount|sum)[\s:]*(?:ksh|kes)?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i);
      if (totalMatch) {
        totalAmount = parseFloat(totalMatch[1].replace(/,/g, ''));
      }
      
      // Extract merchant name (usually first non-empty line)
      if (!merchantName && trimmedLine && !trimmedLine.match(/^\d+/) && trimmedLine.length > 3) {
        merchantName = trimmedLine;
      }
      
      // Extract date
      const dateMatch = trimmedLine.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
      if (dateMatch) {
        const [, day, month, year] = dateMatch;
        const fullYear = year.length === 2 ? `20${year}` : year;
        date = `${fullYear}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }

      // Extract line items (simple pattern matching)
      const itemMatch = trimmedLine.match(/^(.+?)\s+(\d+(?:\.\d{2})?)\s*$/);
      if (itemMatch && !trimmedLine.toLowerCase().includes('total')) {
        const [, itemName, price] = itemMatch;
        items.push({
          name: itemName.trim(),
          quantity: 1,
          unitPrice: parseFloat(price),
          totalPrice: parseFloat(price),
        });
      }
    }

    return {
      merchantName: merchantName || 'Unknown Merchant',
      totalAmount,
      date,
      currency: 'KES',
      items,
      confidence: 0.80 + Math.random() * 0.1,
      rawText: text,
    };
  }

  // Check stock availability for shopping list items
  async checkStockAvailability(
    items: ShoppingListItem[],
    businessId: string
  ): Promise<StockCheckResult[]> {
    try {
      const results: StockCheckResult[] = [];
      
      for (const item of items) {
        // Search for matching products in local database
        const matchingProducts = await searchProducts(businessId, item.name, 5);
        
        let bestMatch = null;
        let inStock = false;
        let availableQuantity = 0;
        
        if (matchingProducts.length > 0) {
          // Find best match based on name similarity
          bestMatch = matchingProducts[0]; // Simple: take first match
          
          // Get stock level for this product
          const stockLevels = await getOfflineData(
            'stock_levels',
            'product_id = ?',
            [bestMatch.id]
          );
          
          if (stockLevels.length > 0) {
            availableQuantity = stockLevels[0].quantity || 0;
            inStock = availableQuantity >= item.quantity;
          }
        }
        
        results.push({
          item,
          inStock,
          availableQuantity,
          matchedProduct: bestMatch,
          suggestedProducts: inStock ? [] : await this.findSimilarProducts(item.name, businessId),
        });
      }
      
      return results;
    } catch (error) {
      console.error('Error checking stock availability:', error);
      throw new Error('Failed to check stock availability.');
    }
  }

  // Find similar products for out-of-stock items
  private async findSimilarProducts(itemName: string, businessId: string): Promise<SuggestedProduct[]> {
    try {
      // Simple keyword-based search for similar products
      const keywords = itemName.toLowerCase().split(' ');
      const suggestions: SuggestedProduct[] = [];
      
      for (const keyword of keywords) {
        if (keyword.length > 2) { // Skip very short words
          const products = await searchProducts(businessId, keyword, 3);
          
          for (const product of products) {
            if (!suggestions.find(s => s.id === product.id)) {
              suggestions.push({
                id: product.id,
                name: product.name,
                price: product.sale_price,
                similarity: this.calculateSimilarity(itemName, product.name),
              });
            }
          }
        }
      }
      
      // Sort by similarity and return top 3
      return suggestions
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 3);
    } catch (error) {
      console.error('Error finding similar products:', error);
      return [];
    }
  }

  // Simple similarity calculation (Jaccard similarity)
  private calculateSimilarity(str1: string, str2: string): number {
    const set1 = new Set(str1.toLowerCase().split(' '));
    const set2 = new Set(str2.toLowerCase().split(' '));
    
    const intersection = new Set([...set1].filter(x => set2.has(x)));
    const union = new Set([...set1, ...set2]);
    
    return intersection.size / union.size;
  }

  // Save processed shopping list
  async saveShoppingList(
    businessId: string,
    customerId: string | null,
    imageUri: string,
    items: ShoppingListItem[]
  ): Promise<string> {
    try {
      const shoppingListId = await saveOfflineData('shopping_lists', {
        business_id: businessId,
        customer_id: customerId,
        image_url: imageUri,
        items: JSON.stringify(items),
        status: 'saved',
        confidence_score: items.reduce((sum, item) => sum + item.confidence, 0) / items.length,
      });

      return shoppingListId;
    } catch (error) {
      console.error('Error saving shopping list:', error);
      throw new Error('Failed to save shopping list.');
    }
  }

  // Get saved shopping lists
  async getSavedShoppingLists(businessId: string): Promise<any[]> {
    try {
      return await getOfflineData(
        'shopping_lists',
        'business_id = ? ORDER BY created_at DESC',
        [businessId]
      );
    } catch (error) {
      console.error('Error getting saved shopping lists:', error);
      return [];
    }
  }
}

// Types for OCR service
export interface ShoppingListItem {
  name: string;
  quantity: number;
  unit: string;
  confidence: number;
}

export interface ReceiptData {
  merchantName: string;
  totalAmount: number;
  date: string;
  currency: string;
  items: ReceiptItem[];
  confidence: number;
  rawText: string;
}

export interface ReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface StockCheckResult {
  item: ShoppingListItem;
  inStock: boolean;
  availableQuantity: number;
  matchedProduct?: any;
  suggestedProducts: SuggestedProduct[];
}

export interface SuggestedProduct {
  id: string;
  name: string;
  price: number;
  similarity: number;
}

// Export singleton instance
export const ocrService = OCRService.getInstance();

