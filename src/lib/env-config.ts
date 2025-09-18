// Environment variable management for the application
// This centralizes all environment variable access and provides fallbacks

/**
 * Get the OpenAI API key from environment variables
 * In production, this should be set in Azure Application Settings
 * In development, this should be in your .env file
 */
export const getOpenAIApiKey = (): string => {
  const apiKey = (import.meta as any).env?.VITE_OPENAI_API_KEY;
  
  if (!apiKey) {
    console.warn('OpenAI API key is missing! Please set VITE_OPENAI_API_KEY in your environment.');
  }
  
  return apiKey;
};

/**
 * Check if the OpenAI API key is configured
 */
export const isOpenAIConfigured = (): boolean => {
  return Boolean(getOpenAIApiKey());
};
