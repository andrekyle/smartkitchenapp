interface QueueItem {
  task: () => Promise<any>;
  resolve: (value: any) => void;
  reject: (reason?: any) => void;
  priority: number;
  cacheKey?: string;
  retryCount?: number;
}

interface QueueOptions {
  delayBetweenRequests?: number;
  retryCount?: number;
  baseDelay?: number;
  maxDelay?: number;
  cacheMaxAge?: number;
}

interface CachedResult {
  data: any;
  timestamp: number;
}

interface QueueStats {
  totalProcessed: number;
  totalErrors: number;
  currentQueueSize: number;
  cacheSize: number;
  lastProcessedTime: number | null;
}

export class EnhancedRequestQueue {
  private queue: QueueItem[] = [];
  private isProcessing: boolean = false;
  private options: QueueOptions;
  private cache: Map<string, CachedResult> = new Map();
  private stats: QueueStats = {
    totalProcessed: 0,
    totalErrors: 0,
    currentQueueSize: 0,
    cacheSize: 0,
    lastProcessedTime: null
  };

  constructor(options: QueueOptions = {}) {
    this.options = {
      delayBetweenRequests: options.delayBetweenRequests || 500,
      retryCount: options.retryCount || 3,
      baseDelay: options.baseDelay || 300,
      maxDelay: options.maxDelay || 10000,
      cacheMaxAge: options.cacheMaxAge || 60000 // 1 minute cache lifetime
    };
  }

  public add<T>(task: () => Promise<T>, options: { priority?: number; cacheKey?: string } = {}): Promise<T> {
    // Check cache first
    if (options.cacheKey && this.cache.has(options.cacheKey)) {
      const cached = this.cache.get(options.cacheKey);
      if (cached && (Date.now() - cached.timestamp < this.options.cacheMaxAge!)) {
        console.log(`Cache hit for ${options.cacheKey}`);
        return Promise.resolve(cached.data);
      } else if (cached) {
        // Remove expired cache entry
        this.cache.delete(options.cacheKey);
      }
    }

    return new Promise<T>((resolve, reject) => {
      // Add to queue with priority (higher number = higher priority)
      this.queue.push({
        task,
        resolve,
        reject,
        priority: options.priority || 1,
        cacheKey: options.cacheKey,
        retryCount: 0
      });
      
      // Sort by priority (highest first)
      this.queue.sort((a, b) => b.priority - a.priority);
      
      this.stats.currentQueueSize = this.queue.length;
      
      if (!this.isProcessing) {
        this.processQueue();
      }
    });
  }

  public async batchOperations<T>(tasks: (() => Promise<T>)[], options: { priority?: number; cacheKey?: string } = {}): Promise<T[]> {
    // Check cache first for the entire batch
    if (options.cacheKey && this.cache.has(options.cacheKey)) {
      const cached = this.cache.get(options.cacheKey);
      if (cached && (Date.now() - cached.timestamp < this.options.cacheMaxAge!)) {
        console.log(`Batch cache hit for ${options.cacheKey}`);
        return Promise.resolve(cached.data);
      } else if (cached) {
        // Remove expired cache entry
        this.cache.delete(options.cacheKey);
      }
    }
    
    const results: T[] = [];
    for (const task of tasks) {
      const result = await this.add<T>(task, options);
      results.push(result);
    }
    
    // Cache the batch results
    if (options.cacheKey) {
      this.cache.set(options.cacheKey, {
        data: results,
        timestamp: Date.now()
      });
      this.stats.cacheSize = this.cache.size;
    }
    
    return results;
  }

  private async processQueue(): Promise<void> {
    if (this.queue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    const item = this.queue.shift()!;
    this.stats.currentQueueSize = this.queue.length;

    try {
      // Execute the task
      const result = await item.task();
      
      // Cache the result if needed
      if (item.cacheKey) {
        this.cache.set(item.cacheKey, {
          data: result,
          timestamp: Date.now()
        });
        this.stats.cacheSize = this.cache.size;
      }
      
      item.resolve(result);
      this.stats.totalProcessed++;
      this.stats.lastProcessedTime = Date.now();
    } catch (error) {
      // Retry logic
      if ((item.retryCount || 0) < this.options.retryCount!) {
        console.warn(`Retrying task (${item.retryCount! + 1}/${this.options.retryCount})...`);
        
        // Calculate exponential backoff
        const delay = Math.min(
          this.options.baseDelay! * Math.pow(2, item.retryCount || 0),
          this.options.maxDelay!
        );
        
        // Re-add with incremented retry count
        this.queue.unshift({
          ...item,
          retryCount: (item.retryCount || 0) + 1
        });
        
        // Sort by priority again
        this.queue.sort((a, b) => b.priority - a.priority);
        this.stats.currentQueueSize = this.queue.length;
        
        // Wait before next attempt
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        // All retries failed
        item.reject(error);
        this.stats.totalErrors++;
      }
    }

    // Wait before processing the next item
    await new Promise(resolve => setTimeout(resolve, this.options.delayBetweenRequests));
    
    // Process the next item
    this.processQueue();
  }

  public getStats(): QueueStats {
    return {
      ...this.stats,
      currentQueueSize: this.queue.length,
      cacheSize: this.cache.size
    };
  }

  public clearCache(key?: string): void {
    if (key) {
      this.cache.delete(key);
    } else {
      this.cache.clear();
    }
    this.stats.cacheSize = this.cache.size;
  }
}
