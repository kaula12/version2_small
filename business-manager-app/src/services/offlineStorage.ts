import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

// SQLite database for offline storage
const db = SQLite.openDatabase('business_manager.db');

// Initialize offline database
export const initializeOfflineDB = async (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        // Create tables that mirror Supabase schema for offline use
        
        // Products table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            category_id TEXT,
            supplier_id TEXT,
            sku TEXT,
            barcode TEXT,
            name TEXT NOT NULL,
            description TEXT,
            is_service INTEGER DEFAULT 0,
            cost_price REAL DEFAULT 0,
            sale_price REAL NOT NULL,
            unit_of_measure TEXT DEFAULT 'pcs',
            low_stock_threshold INTEGER DEFAULT 10,
            track_inventory INTEGER DEFAULT 1,
            tax_rate REAL DEFAULT 0,
            image_url TEXT,
            variants TEXT,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Stock levels table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS stock_levels (
            id TEXT PRIMARY KEY,
            product_id TEXT NOT NULL,
            location_id TEXT NOT NULL,
            quantity INTEGER DEFAULT 0,
            reserved_quantity INTEGER DEFAULT 0,
            last_counted_at TEXT,
            last_updated TEXT DEFAULT CURRENT_TIMESTAMP,
            sync_status TEXT DEFAULT 'pending',
            UNIQUE(product_id, location_id)
          );
        `);

        // Sales table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS sales (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            location_id TEXT NOT NULL,
            user_id TEXT NOT NULL,
            customer_id TEXT,
            sale_number TEXT NOT NULL,
            subtotal REAL DEFAULT 0,
            tax_amount REAL DEFAULT 0,
            discount_amount REAL DEFAULT 0,
            total_amount REAL NOT NULL,
            payment_method TEXT NOT NULL,
            payment_reference TEXT,
            is_credit INTEGER DEFAULT 0,
            credit_due_date TEXT,
            notes TEXT,
            receipt_url TEXT,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Sale items table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS sale_items (
            id TEXT PRIMARY KEY,
            sale_id TEXT NOT NULL,
            product_id TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            unit_price REAL NOT NULL,
            discount_amount REAL DEFAULT 0,
            tax_amount REAL DEFAULT 0,
            total_amount REAL NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Customers table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS customers (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            name TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            address TEXT,
            credit_limit REAL DEFAULT 0,
            current_balance REAL DEFAULT 0,
            loyalty_points INTEGER DEFAULT 0,
            notes TEXT,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Expenses table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS expenses (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            location_id TEXT,
            user_id TEXT NOT NULL,
            supplier_id TEXT,
            category TEXT NOT NULL,
            amount REAL NOT NULL,
            description TEXT NOT NULL,
            receipt_url TEXT,
            receipt_data TEXT,
            payment_method TEXT,
            payment_reference TEXT,
            expense_date TEXT DEFAULT CURRENT_DATE,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Categories table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS categories (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            color TEXT,
            icon TEXT,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Suppliers table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS suppliers (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            name TEXT NOT NULL,
            phone TEXT,
            email TEXT,
            address TEXT,
            contact_person TEXT,
            payment_terms TEXT,
            notes TEXT,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Locations table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS locations (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            name TEXT NOT NULL,
            address TEXT,
            phone TEXT,
            is_main INTEGER DEFAULT 0,
            is_active INTEGER DEFAULT 1,
            sync_status TEXT DEFAULT 'pending',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Sync queue table
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS sync_queue (
            id TEXT PRIMARY KEY,
            table_name TEXT NOT NULL,
            record_id TEXT NOT NULL,
            operation TEXT NOT NULL,
            data TEXT NOT NULL,
            priority INTEGER DEFAULT 1,
            retry_count INTEGER DEFAULT 0,
            error_message TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Shopping lists table (for OCR feature)
        tx.executeSql(`
          CREATE TABLE IF NOT EXISTS shopping_lists (
            id TEXT PRIMARY KEY,
            business_id TEXT NOT NULL,
            customer_id TEXT,
            image_url TEXT,
            extracted_text TEXT,
            items TEXT,
            status TEXT DEFAULT 'pending',
            confidence_score REAL DEFAULT 0,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
          );
        `);

        // Create indexes for better performance
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_products_business_id ON products(business_id);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_products_name ON products(name);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_stock_levels_product_id ON stock_levels(product_id);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_sales_business_id ON sales(business_id);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_customers_business_id ON customers(business_id);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_expenses_business_id ON expenses(business_id);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_sync_queue_priority ON sync_queue(priority, created_at);');
        tx.executeSql('CREATE INDEX IF NOT EXISTS idx_shopping_lists_business_id ON shopping_lists(business_id);');
      },
      (error) => {
        console.error('Error initializing offline database:', error);
        reject(error);
      },
      () => {
        console.log('Offline database initialized successfully');
        resolve();
      }
    );
  });
};

// Generic function to save data offline
export const saveOfflineData = async (
  tableName: string,
  data: any,
  operation: 'INSERT' | 'UPDATE' | 'DELETE' = 'INSERT'
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const id = data.id || uuidv4();
    const now = new Date().toISOString();
    
    db.transaction(
      (tx) => {
        // Save the actual data
        const columns = Object.keys(data).join(', ');
        const placeholders = Object.keys(data).map(() => '?').join(', ');
        const values = Object.values(data);
        
        if (operation === 'INSERT') {
          tx.executeSql(
            `INSERT OR REPLACE INTO ${tableName} (${columns}, sync_status, updated_at) VALUES (${placeholders}, 'pending', ?)`,
            [...values, now],
            (_, result) => {
              // Add to sync queue
              tx.executeSql(
                'INSERT INTO sync_queue (id, table_name, record_id, operation, data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
                [uuidv4(), tableName, id, operation, JSON.stringify(data), now]
              );
            }
          );
        } else if (operation === 'UPDATE') {
          const setClause = Object.keys(data).map(key => `${key} = ?`).join(', ');
          tx.executeSql(
            `UPDATE ${tableName} SET ${setClause}, sync_status = 'pending', updated_at = ? WHERE id = ?`,
            [...values, now, id],
            (_, result) => {
              // Add to sync queue
              tx.executeSql(
                'INSERT INTO sync_queue (id, table_name, record_id, operation, data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
                [uuidv4(), tableName, id, operation, JSON.stringify(data), now]
              );
            }
          );
        } else if (operation === 'DELETE') {
          tx.executeSql(
            `UPDATE ${tableName} SET is_active = 0, sync_status = 'pending', updated_at = ? WHERE id = ?`,
            [now, id],
            (_, result) => {
              // Add to sync queue
              tx.executeSql(
                'INSERT INTO sync_queue (id, table_name, record_id, operation, data, created_at) VALUES (?, ?, ?, ?, ?, ?)',
                [uuidv4(), tableName, id, operation, JSON.stringify({ id }), now]
              );
            }
          );
        }
      },
      (error) => {
        console.error(`Error saving offline data to ${tableName}:`, error);
        reject(error);
      },
      () => {
        resolve(id);
      }
    );
  });
};

// Get offline data
export const getOfflineData = async (
  tableName: string,
  whereClause?: string,
  params?: any[]
): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        const query = whereClause 
          ? `SELECT * FROM ${tableName} WHERE ${whereClause}`
          : `SELECT * FROM ${tableName}`;
        
        tx.executeSql(
          query,
          params || [],
          (_, { rows }) => {
            const data = [];
            for (let i = 0; i < rows.length; i++) {
              data.push(rows.item(i));
            }
            resolve(data);
          }
        );
      },
      (error) => {
        console.error(`Error getting offline data from ${tableName}:`, error);
        reject(error);
      }
    );
  });
};

// Get pending sync operations
export const getPendingSyncOperations = async (): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          'SELECT * FROM sync_queue ORDER BY priority DESC, created_at ASC LIMIT 50',
          [],
          (_, { rows }) => {
            const operations = [];
            for (let i = 0; i < rows.length; i++) {
              const row = rows.item(i);
              operations.push({
                ...row,
                data: JSON.parse(row.data)
              });
            }
            resolve(operations);
          }
        );
      },
      (error) => {
        console.error('Error getting pending sync operations:', error);
        reject(error);
      }
    );
  });
};

// Remove sync operation after successful sync
export const removeSyncOperation = async (operationId: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          'DELETE FROM sync_queue WHERE id = ?',
          [operationId],
          () => resolve(),
          (_, error) => {
            console.error('Error removing sync operation:', error);
            reject(error);
            return false;
          }
        );
      }
    );
  });
};

// Update sync status
export const updateSyncStatus = async (
  tableName: string,
  recordId: string,
  status: 'pending' | 'synced' | 'failed' | 'conflict'
): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `UPDATE ${tableName} SET sync_status = ? WHERE id = ?`,
          [status, recordId],
          () => resolve(),
          (_, error) => {
            console.error('Error updating sync status:', error);
            reject(error);
            return false;
          }
        );
      }
    );
  });
};

// Clear all offline data (for logout or reset)
export const clearOfflineData = async (): Promise<void> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        const tables = [
          'products', 'stock_levels', 'sales', 'sale_items', 
          'customers', 'expenses', 'categories', 'suppliers', 
          'locations', 'sync_queue', 'shopping_lists'
        ];
        tables.forEach(table => {
          tx.executeSql(`DELETE FROM ${table}`);
        });
      },
      (error) => {
        console.error('Error clearing offline data:', error);
        reject(error);
      },
      () => {
        console.log('Offline data cleared successfully');
        resolve();
      }
    );
  });
};

// Store app settings
export const storeAppSetting = async (key: string, value: any): Promise<void> => {
  try {
    await AsyncStorage.setItem(`@BusinessManager:${key}`, JSON.stringify(value));
  } catch (error) {
    console.error('Error storing app setting:', error);
    throw error;
  }
};

// Get app settings
export const getAppSetting = async (key: string, defaultValue?: any): Promise<any> => {
  try {
    const value = await AsyncStorage.getItem(`@BusinessManager:${key}`);
    return value ? JSON.parse(value) : defaultValue;
  } catch (error) {
    console.error('Error getting app setting:', error);
    return defaultValue;
  }
};

// Remove app setting
export const removeAppSetting = async (key: string): Promise<void> => {
  try {
    await AsyncStorage.removeItem(`@BusinessManager:${key}`);
  } catch (error) {
    console.error('Error removing app setting:', error);
    throw error;
  }
};

// Search products by name or barcode
export const searchProducts = async (
  businessId: string,
  query: string,
  limit: number = 20
): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `SELECT * FROM products 
           WHERE business_id = ? 
           AND is_active = 1 
           AND (name LIKE ? OR barcode LIKE ? OR sku LIKE ?) 
           ORDER BY name ASC 
           LIMIT ?`,
          [businessId, `%${query}%`, `%${query}%`, `%${query}%`, limit],
          (_, { rows }) => {
            const products = [];
            for (let i = 0; i < rows.length; i++) {
              products.push(rows.item(i));
            }
            resolve(products);
          }
        );
      },
      (error) => {
        console.error('Error searching products:', error);
        reject(error);
      }
    );
  });
};

// Get low stock products
export const getLowStockProducts = async (businessId: string): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `SELECT p.*, sl.quantity 
           FROM products p 
           LEFT JOIN stock_levels sl ON p.id = sl.product_id 
           WHERE p.business_id = ? 
           AND p.is_active = 1 
           AND p.track_inventory = 1 
           AND (sl.quantity <= p.low_stock_threshold OR sl.quantity IS NULL)
           ORDER BY sl.quantity ASC`,
          [businessId],
          (_, { rows }) => {
            const products = [];
            for (let i = 0; i < rows.length; i++) {
              products.push(rows.item(i));
            }
            resolve(products);
          }
        );
      },
      (error) => {
        console.error('Error getting low stock products:', error);
        reject(error);
      }
    );
  });
};

