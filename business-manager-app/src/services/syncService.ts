import NetInfo from '@react-native-netinfo/netinfo';
import { supabase } from './supabase';
import { 
  getPendingSyncOperations, 
  removeSyncOperation, 
  updateSyncStatus,
  getOfflineData,
  saveOfflineData 
} from './offlineStorage';

export class SyncService {
  private static instance: SyncService;
  private syncInterval: NodeJS.Timeout | null = null;
  private isSyncing = false;
  private syncListeners: Array<(status: SyncStatus) => void> = [];

  public static getInstance(): SyncService {
    if (!SyncService.instance) {
      SyncService.instance = new SyncService();
    }
    return SyncService.instance;
  }

  // Start periodic sync
  startPeriodicSync(intervalMs: number = 30000): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(() => {
      this.syncData();
    }, intervalMs);

    // Initial sync
    this.syncData();
  }

  // Stop periodic sync
  stopPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  // Add sync status listener
  addSyncListener(listener: (status: SyncStatus) => void): void {
    this.syncListeners.push(listener);
  }

  // Remove sync status listener
  removeSyncListener(listener: (status: SyncStatus) => void): void {
    this.syncListeners = this.syncListeners.filter(l => l !== listener);
  }

  // Notify sync listeners
  private notifySyncListeners(status: SyncStatus): void {
    this.syncListeners.forEach(listener => listener(status));
  }

  // Main sync function
  async syncData(): Promise<void> {
    if (this.isSyncing) {
      return; // Already syncing
    }

    try {
      this.isSyncing = true;
      this.notifySyncListeners({ status: 'syncing', progress: 0 });

      // Check network connectivity
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected) {
        this.notifySyncListeners({ 
          status: 'offline', 
          message: 'No internet connection' 
        });
        return;
      }

      // Check authentication
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        this.notifySyncListeners({ 
          status: 'error', 
          message: 'Not authenticated' 
        });
        return;
      }

      // Get pending operations
      const pendingOps = await getPendingSyncOperations();
      if (pendingOps.length === 0) {
        this.notifySyncListeners({ 
          status: 'success', 
          message: 'All data synced' 
        });
        return;
      }

      // Process operations
      let processed = 0;
      const total = pendingOps.length;

      for (const operation of pendingOps) {
        try {
          await this.processSyncOperation(operation);
          await removeSyncOperation(operation.id);
          processed++;
          
          this.notifySyncListeners({ 
            status: 'syncing', 
            progress: (processed / total) * 100 
          });
        } catch (error) {
          console.error('Error processing sync operation:', error);
          // Update retry count or mark as failed
          await this.handleSyncError(operation, error);
        }
      }

      // Pull latest data from server
      await this.pullLatestData();

      this.notifySyncListeners({ 
        status: 'success', 
        message: `Synced ${processed} operations` 
      });

    } catch (error) {
      console.error('Sync error:', error);
      this.notifySyncListeners({ 
        status: 'error', 
        message: error.message || 'Sync failed' 
      });
    } finally {
      this.isSyncing = false;
    }
  }

  // Process individual sync operation
  private async processSyncOperation(operation: any): Promise<void> {
    const { table_name, operation: op, data } = operation;

    switch (op) {
      case 'INSERT':
        await this.syncInsert(table_name, data);
        break;
      case 'UPDATE':
        await this.syncUpdate(table_name, data);
        break;
      case 'DELETE':
        await this.syncDelete(table_name, data);
        break;
      default:
        throw new Error(`Unknown operation: ${op}`);
    }
  }

  // Sync insert operation
  private async syncInsert(tableName: string, data: any): Promise<void> {
    const { error } = await supabase
      .from(tableName)
      .insert(data);

    if (error) {
      throw error;
    }

    // Update local sync status
    await updateSyncStatus(tableName, data.id, 'synced');
  }

  // Sync update operation
  private async syncUpdate(tableName: string, data: any): Promise<void> {
    const { error } = await supabase
      .from(tableName)
      .update(data)
      .eq('id', data.id);

    if (error) {
      throw error;
    }

    // Update local sync status
    await updateSyncStatus(tableName, data.id, 'synced');
  }

  // Sync delete operation
  private async syncDelete(tableName: string, data: any): Promise<void> {
    const { error } = await supabase
      .from(tableName)
      .delete()
      .eq('id', data.id);

    if (error) {
      throw error;
    }

    // Update local sync status
    await updateSyncStatus(tableName, data.id, 'synced');
  }

  // Pull latest data from server
  private async pullLatestData(): Promise<void> {
    try {
      // Get user's business ID
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get user's businesses
      const { data: businesses } = await supabase
        .from('businesses')
        .select('id')
        .eq('owner_id', user.id);

      if (!businesses || businesses.length === 0) return;

      const businessIds = businesses.map(b => b.id);

      // Pull products
      await this.pullTableData('products', 'business_id', businessIds);
      
      // Pull customers
      await this.pullTableData('customers', 'business_id', businessIds);
      
      // Pull categories
      await this.pullTableData('categories', 'business_id', businessIds);
      
      // Pull suppliers
      await this.pullTableData('suppliers', 'business_id', businessIds);
      
      // Pull locations
      await this.pullTableData('locations', 'business_id', businessIds);

    } catch (error) {
      console.error('Error pulling latest data:', error);
    }
  }

  // Pull data for specific table
  private async pullTableData(
    tableName: string, 
    filterColumn: string, 
    filterValues: string[]
  ): Promise<void> {
    try {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .in(filterColumn, filterValues)
        .gte('updated_at', this.getLastSyncTime(tableName));

      if (error) {
        throw error;
      }

      if (data && data.length > 0) {
        // Save to local database
        for (const record of data) {
          await saveOfflineData(tableName, {
            ...record,
            sync_status: 'synced'
          }, 'INSERT');
        }

        // Update last sync time
        this.setLastSyncTime(tableName, new Date().toISOString());
      }
    } catch (error) {
      console.error(`Error pulling ${tableName} data:`, error);
    }
  }

  // Handle sync errors
  private async handleSyncError(operation: any, error: any): Promise<void> {
    const maxRetries = 3;
    const retryCount = operation.retry_count || 0;

    if (retryCount < maxRetries) {
      // Increment retry count
      // In a real implementation, you'd update the sync_queue table
      console.log(`Retrying operation ${operation.id}, attempt ${retryCount + 1}`);
    } else {
      // Mark as failed
      await updateSyncStatus(operation.table_name, operation.record_id, 'failed');
      console.error(`Operation ${operation.id} failed after ${maxRetries} retries:`, error);
    }
  }

  // Get last sync time for a table
  private getLastSyncTime(tableName: string): string {
    // In a real implementation, store this in AsyncStorage
    // For now, return a default time (24 hours ago)
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString();
  }

  // Set last sync time for a table
  private setLastSyncTime(tableName: string, timestamp: string): void {
    // In a real implementation, store this in AsyncStorage
    console.log(`Last sync time for ${tableName}: ${timestamp}`);
  }

  // Force sync specific record
  async forceSyncRecord(tableName: string, recordId: string): Promise<void> {
    try {
      const records = await getOfflineData(tableName, 'id = ?', [recordId]);
      if (records.length === 0) {
        throw new Error('Record not found');
      }

      const record = records[0];
      await this.syncInsert(tableName, record);
      await updateSyncStatus(tableName, recordId, 'synced');

    } catch (error) {
      console.error('Error force syncing record:', error);
      throw error;
    }
  }

  // Get sync statistics
  async getSyncStats(): Promise<SyncStats> {
    try {
      const pendingOps = await getPendingSyncOperations();
      const tables = ['products', 'sales', 'customers', 'expenses'];
      
      const stats: SyncStats = {
        pendingOperations: pendingOps.length,
        lastSyncTime: this.getLastSyncTime('general'),
        tableStats: {}
      };

      for (const table of tables) {
        const pendingCount = pendingOps.filter(op => op.table_name === table).length;
        const totalRecords = await getOfflineData(table);
        const syncedRecords = totalRecords.filter(r => r.sync_status === 'synced');
        
        stats.tableStats[table] = {
          total: totalRecords.length,
          synced: syncedRecords.length,
          pending: pendingCount,
          failed: totalRecords.filter(r => r.sync_status === 'failed').length
        };
      }

      return stats;
    } catch (error) {
      console.error('Error getting sync stats:', error);
      return {
        pendingOperations: 0,
        lastSyncTime: new Date().toISOString(),
        tableStats: {}
      };
    }
  }
}

// Types
export interface SyncStatus {
  status: 'syncing' | 'success' | 'error' | 'offline';
  progress?: number;
  message?: string;
}

export interface SyncStats {
  pendingOperations: number;
  lastSyncTime: string;
  tableStats: {
    [tableName: string]: {
      total: number;
      synced: number;
      pending: number;
      failed: number;
    };
  };
}

// Export singleton instance
export const syncService = SyncService.getInstance();

