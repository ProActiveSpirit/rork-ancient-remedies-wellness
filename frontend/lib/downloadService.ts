import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export interface PurchasedEbook {
  id: string;
  productId: string;
  productName: string;
  purchaseDate: string;
  downloadUrl?: string;
  localPath?: string;
  isDownloaded: boolean;
}

export interface DownloadProgress {
  productId: string;
  progress: number; // 0-1
  isDownloading: boolean;
  error?: string;
}

class DownloadService {
  private static instance: DownloadService;
  private purchasedEbooks: PurchasedEbook[] = [];
  private downloadProgress: Map<string, DownloadProgress> = new Map();
  private listeners: ((ebooks: PurchasedEbook[]) => void)[] = [];
  private progressListeners: ((progress: Map<string, DownloadProgress>) => void)[] = [];

  static getInstance(): DownloadService {
    if (!DownloadService.instance) {
      DownloadService.instance = new DownloadService();
    }
    return DownloadService.instance;
  }

  // Initialize and load purchased ebooks from storage
  async initialize(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('purchased_ebooks');
      if (stored) {
        this.purchasedEbooks = JSON.parse(stored);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Error loading purchased ebooks:', error);
    }
  }

  // Add a purchased ebook
  async addPurchasedEbook(productId: string, productName: string, downloadUrl?: string): Promise<void> {
    try {
      const existingIndex = this.purchasedEbooks.findIndex(ebook => ebook.productId === productId);
      
      const purchasedEbook: PurchasedEbook = {
        id: `purchase_${productId}_${Date.now()}`,
        productId,
        productName,
        purchaseDate: new Date().toISOString(),
        downloadUrl,
        isDownloaded: false,
      };

      if (existingIndex >= 0) {
        // Update existing purchase
        this.purchasedEbooks[existingIndex] = purchasedEbook;
      } else {
        // Add new purchase
        this.purchasedEbooks.push(purchasedEbook);
      }

      await this.savePurchasedEbooks();
      this.notifyListeners();
    } catch (error) {
      console.error('Error adding purchased ebook:', error);
    }
  }

  // Get all purchased ebooks
  getPurchasedEbooks(): PurchasedEbook[] {
    return this.purchasedEbooks;
  }

  // Check if an ebook is purchased
  isPurchased(productId: string): boolean {
    return this.purchasedEbooks.some(ebook => ebook.productId === productId);
  }

  // Download an ebook
  async downloadEbook(productId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const ebook = this.purchasedEbooks.find(e => e.productId === productId);
      if (!ebook) {
        return { success: false, error: 'Ebook not found in purchases' };
      }

      if (ebook.isDownloaded && ebook.localPath) {
        // Already downloaded, open the file
        await this.openEbook(ebook.localPath);
        return { success: true };
      }

      // Start download
      this.setDownloadProgress(productId, { productId, progress: 0, isDownloading: true });

      // For demo purposes, we'll simulate a download with a mock PDF URL
      // In a real app, this would be the actual download URL from your backend
      const mockDownloadUrl = ebook.downloadUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
      
      const fileName = `${productId}_${ebook.productName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      const localPath = `${FileSystem.documentDirectory}${fileName}`;

      // Download with progress tracking
      const downloadResumable = FileSystem.createDownloadResumable(
        mockDownloadUrl,
        localPath,
        {},
        (downloadProgress) => {
          const progress = downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite;
          this.setDownloadProgress(productId, { 
            productId, 
            progress: Math.min(progress, 0.95), // Cap at 95% until complete
            isDownloading: true 
          });
        }
      );

      const result = await downloadResumable.downloadAsync();
      
      if (result && result.uri) {
        // Update ebook record
        const ebookIndex = this.purchasedEbooks.findIndex(e => e.productId === productId);
        if (ebookIndex >= 0) {
          this.purchasedEbooks[ebookIndex].localPath = result.uri;
          this.purchasedEbooks[ebookIndex].isDownloaded = true;
          await this.savePurchasedEbooks();
        }

        // Complete download progress
        this.setDownloadProgress(productId, { 
          productId, 
          progress: 1, 
          isDownloading: false 
        });

        this.notifyListeners();
        
        // Auto-open the downloaded file
        await this.openEbook(result.uri);
        
        return { success: true };
      } else {
        throw new Error('Download failed');
      }
    } catch (error: any) {
      console.error('Download error:', error);
      this.setDownloadProgress(productId, { 
        productId, 
        progress: 0, 
        isDownloading: false, 
        error: error.message 
      });
      return { success: false, error: error.message };
    }
  }

  // Open/share an ebook file
  async openEbook(localPath: string): Promise<void> {
    try {
      const fileInfo = await FileSystem.getInfoAsync(localPath);
      if (fileInfo.exists) {
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(localPath);
        } else {
          console.log('✅ File Ready: Your ebook has been downloaded successfully!');
        }
      } else {
        console.log('❌ File Not Found: The ebook file could not be found. Please try downloading again.');
      }
    } catch (error) {
      console.error('Error opening ebook:', error);
      console.log('❌ Error: Could not open the ebook file.');
    }
  }

  // Get download progress for a specific ebook
  getDownloadProgress(productId: string): DownloadProgress | undefined {
    return this.downloadProgress.get(productId);
  }

  // Set download progress
  private setDownloadProgress(productId: string, progress: DownloadProgress): void {
    this.downloadProgress.set(productId, progress);
    this.notifyProgressListeners();
  }

  // Subscribe to purchased ebooks changes
  subscribe(listener: (ebooks: PurchasedEbook[]) => void): () => void {
    this.listeners.push(listener);
    return () => {
      const index = this.listeners.indexOf(listener);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Subscribe to download progress changes
  subscribeToProgress(listener: (progress: Map<string, DownloadProgress>) => void): () => void {
    this.progressListeners.push(listener);
    return () => {
      const index = this.progressListeners.indexOf(listener);
      if (index > -1) {
        this.progressListeners.splice(index, 1);
      }
    };
  }

  // Notify listeners of changes
  private notifyListeners(): void {
    this.listeners.forEach(listener => listener(this.purchasedEbooks));
  }

  // Notify progress listeners
  private notifyProgressListeners(): void {
    this.progressListeners.forEach(listener => listener(this.downloadProgress));
  }

  // Save purchased ebooks to storage
  private async savePurchasedEbooks(): Promise<void> {
    try {
      await AsyncStorage.setItem('purchased_ebooks', JSON.stringify(this.purchasedEbooks));
    } catch (error) {
      console.error('Error saving purchased ebooks:', error);
    }
  }

  // Clear all downloads (for testing)
  async clearAllDownloads(): Promise<void> {
    try {
      this.purchasedEbooks = [];
      this.downloadProgress.clear();
      await AsyncStorage.removeItem('purchased_ebooks');
      this.notifyListeners();
      this.notifyProgressListeners();
    } catch (error) {
      console.error('Error clearing downloads:', error);
    }
  }
}

export const downloadService = DownloadService.getInstance();
