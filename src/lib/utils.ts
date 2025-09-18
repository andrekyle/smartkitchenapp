import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Sleep utility function for adding controlled delays
 */
export const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Retries a function with exponential backoff
 * @param fn The function to retry
 * @param options Configuration options for the retry
 * @returns Promise that resolves with thse return value of fn
 */
export async function retry<T>(
  fn: () => Promise<T>, 
  options: {
    retriesLeft?: number;
    delay?: number;
    maxDelay?: number;
    onRetry?: (attempt: number, delay: number, error: Error) => void;
  } = {}
): Promise<T> {
  const {
    retriesLeft = 3,
    delay = 300,
    maxDelay = 10000,
    onRetry = () => {}
  } = options;
  
  try {
    return await fn();
  } catch (error) {
    if (retriesLeft <= 0) {
      throw error;
    }

    // If it's a rate limit error, wait longer
    const isRateLimit = error instanceof Error && 
      (error.message.includes('rate limit') || 
       error.message.includes('429') ||
       error.message.includes('/_spark/kv'));

    // Exponential backoff with jitter
    const baseDelay = isRateLimit ? delay * 2 : delay;
    const jitter = Math.random() * 200;
    const nextDelay = Math.min(baseDelay + jitter, maxDelay);
    
    if (error instanceof Error) {
      onRetry(options.retriesLeft! - retriesLeft + 1, nextDelay, error);
    }

    await sleep(nextDelay);
    
    console.log(`Retrying after ${nextDelay}ms, ${retriesLeft} retries left`);
    return retry(
      fn, 
      { 
        retriesLeft: retriesLeft - 1, 
        delay: baseDelay * 1.5,
        maxDelay,
        onRetry
      }
    );
  }
}

/**
 * Creates a queue for sequential API calls to avoid rate limits
 * Enhanced version with priority queuing and better adaptive behavior
 */
export class RequestQueue {
  private queue: Array<{
    fn: () => Promise<any>;
    priority: number;
    timestamp: number;
    key?: string;
  }> = [];
  private processing = false;
  private delayBetweenRequests: number;
  private retryCount: number;
  private baseDelay: number;
  private maxDelay: number;
  private rateLimitErrorsCount: number = 0;
  private lastSuccessTime: number = Date.now();
  private cache: Map<string, {data: any, timestamp: number}> = new Map();
  private cacheMaxAge: number;

  constructor(options: {
    delayBetweenRequests?: number;
    retryCount?: number;
    baseDelay?: number;
    maxDelay?: number;
    cacheMaxAge?: number;
  } = {}) {
    this.delayBetweenRequests = options.delayBetweenRequests || 500;
    this.retryCount = options.retryCount || 3;
    this.baseDelay = options.baseDelay || 300;
    this.maxDelay = options.maxDelay || 10000;
    this.cacheMaxAge = options.cacheMaxAge || 60000; // Default cache lifetime: 1 minute
  }

  async add<T>(
    fn: () => Promise<T>,
    options: { priority?: number; key?: string } = {}
  ): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const { priority = 1, key } = options;

      const task = {
        fn: async () => {
          try {
            const result = await retry(fn, {
            retriesLeft: this.retryCount,
            delay: this.baseDelay,
            maxDelay: this.maxDelay,
            onRetry: (attempt, delay, error) => {
              console.log(`Retry attempt ${attempt} after ${delay}ms, error: ${error.message}`);
              
              if (error.message.includes('rate limit') || 
                  error.message.includes('429') || 
                  error.message.includes('/_spark/kv')) {
                this.rateLimitErrorsCount++;
                
                // If we're hitting rate limits frequently, increase delays between requests
                if (this.rateLimitErrorsCount > 5) {
                  this.delayBetweenRequests = Math.min(this.maxDelay, this.delayBetweenRequests * 1.5);
                }
              }
            }
          });
            resolve(result);
          } catch (error) {
            reject(error);
          }
        },
        priority,
        timestamp: Date.now(),
        key,
      };

      this.queue.push(task);
      this.queue.sort((a, b) => b.priority - a.priority);

      if (!this.processing) {
        this.processQueue();
      }
    });
  }

  private async processQueue() {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (task) {
        await task.fn();
        if (this.queue.length > 0) {
          // Use adaptive delay based on rate limit experience
          await sleep(this.delayBetweenRequests);
        }
      }
    }

    // Gradually reduce delay if we haven't had rate limit errors
    if (this.rateLimitErrorsCount === 0 && this.delayBetweenRequests > 500) {
      this.delayBetweenRequests = Math.max(500, this.delayBetweenRequests * 0.9);
    }
    
    // Reset rate limit error count
    this.rateLimitErrorsCount = 0;
    this.processing = false;
  }
}
