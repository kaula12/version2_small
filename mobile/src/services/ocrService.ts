import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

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
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Gallery Permission Required',
          'Please enable gallery access to select images.',
          [{ text: 'OK' }]
        );
        return null;
      }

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
  async processShoppingList(imageUri: string): Promise<ShoppingListItem[]> {
    try {
      // In a real implementation, you would use:
      // - Google ML Kit Text Recognition
      // - AWS Textract
      // - Azure Computer Vision
      // - Custom ML model
      
      // For now, we'll simulate OCR processing
      const extractedText = await this.simulateOCR(imageUri);
      return this.parseShoppingListText(extractedText);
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
    
    // Return simulated extracted text
    // In real implementation, this would call actual OCR service
    return `
      Shopping List:
      - 2kg Rice
      - 1 liter Cooking Oil
      - 500g Sugar
      - 1kg Wheat Flour
      - 2 packets Salt
      - 1 bottle Tomato Sauce
      - 3kg Potatoes
      - 1kg Onions
      - 500g Carrots
      - 1 packet Tea Leaves
    `;
  }

  // Parse shopping list text into structured items
  private parseShoppingListText(text: string): ShoppingListItem[] {
    const items: ShoppingListItem[] = [];
    const lines = text.split('\n').filter(line => line.trim());

    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine || trimmedLine.toLowerCase().includes('shopping list')) continue;

      // Extract quantity and item name using regex
      const match = trimmedLine.match(/^[-•*]?\s*(\d+(?:\.\d+)?)\s*(\w+)?\s+(.+)$/i);
      
      if (match) {
        const [, quantity, unit, name] = match;
        items.push({
          name: name.trim(),
          quantity: parseFloat(quantity),
          unit: unit || 'pcs',
          confidence: 0.85, // Simulated confidence score
        });
      } else {
        // Fallback: treat as item name with quantity 1
        const cleanName = trimmedLine.replace(/^[-•*]\s*/, '').trim();
        if (cleanName) {
          items.push({
            name: cleanName,
            quantity: 1,
            unit: 'pcs',
            confidence: 0.70,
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
    }

    return {
      merchantName: merchantName || 'Unknown Merchant',
      totalAmount,
      date,
      currency: 'KES',
      items: [], // Could be extracted if needed
      confidence: 0.80,
      rawText: text,
    };
  }

  // Check stock availability for shopping list items
  async checkStockAvailability(
    items: ShoppingListItem[],
    businessId: string
  ): Promise<StockCheckResult[]> {
    try {
      // This would query your local database or Supabase
      // For now, we'll simulate stock checking
      const results: StockCheckResult[] = [];
      
      for (const item of items) {
        // Simulate stock lookup
        const inStock = Math.random() > 0.3; // 70% chance item is in stock
        const availableQuantity = inStock ? Math.floor(Math.random() * 100) + 1 : 0;
        
        results.push({
          item,
          inStock,
          availableQuantity,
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
    // This would use fuzzy matching or search algorithms
    // For now, return empty array
    return [];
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

