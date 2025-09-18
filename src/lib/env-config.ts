
/**
 * Environment configuration for the application
 * This centralizes access to environment variables with proper typing and fallbacks
 */

// Define environment variable interface for TypeScript type checking
interface EnvConfig {
  OPENAI_API_KEY?: string;
  API_BASE_URL: string;
  DEBUG_MODE: boolean;
}

// Parse the import.meta.env object (populated by Vite)
const env = (import.meta as any).env || {};

// Export a centralized config object with proper typing and defaults
export const config: EnvConfig = {
  OPENAI_API_KEY: env.VITE_OPENAI_API_KEY as string,
  API_BASE_URL: env.VITE_API_BASE_URL || 'https://api.openai.com',
  DEBUG_MODE: env.VITE_DEBUG_MODE === 'true' || false
};

// Helper function to check if the OpenAI API is configured
export const isOpenAIConfigured = (): boolean => {
  return !!config.OPENAI_API_KEY && config.OPENAI_API_KEY.startsWith('sk-');
};