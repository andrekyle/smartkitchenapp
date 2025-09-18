# Running the Afrika Tikkun Kitchen Application

This guide provides instructions on how to run the Afrika Tikkun Kitchen application locally.

## Prerequisites

- Node.js 18 or higher
- npm 9 or higher
- Azure Functions Core Tools (for API development)

## Environment Setup

1. Create a `.env` file in the root directory with the following variables:
   ```
   VITE_OPENAI_API_KEY=your-openai-api-key
   VITE_API_BASE_URL=https://api.openai.com
   VITE_DEBUG_MODE=false
   ```

2. If you don't have an OpenAI API key, the application will still run, but the AI assistant features will be disabled.

## Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. The application will be available at [http://localhost:5173](http://localhost:5173) (or another port if 5173 is already in use)

## API Setup (Optional)

1. Navigate to the API directory:
   ```bash
   cd api
   ```

2. Install Azure Functions dependencies:
   ```bash
   npm install
   ```

3. Start the Functions runtime:
   ```bash
   npm start
   ```

4. The API endpoints will be available at [http://localhost:7071/api](http://localhost:7071/api)

## Accessing the Application

Once the application is running, you can:

1. View the dashboard to see inventory overview
2. Manage inventory items through the Inventory tab
3. Handle alerts in the Alerts tab
4. Monitor expiring items in the Expiry tab
5. Plan meals in the Meals tab
6. Generate reports in the Reports tab
7. Use the AI assistant for help in the Assistant tab

## Troubleshooting

If you encounter any issues:

1. Verify that your `.env` file contains the necessary environment variables
2. Check the browser console for error messages
3. Ensure all dependencies are properly installed
4. Try clearing your browser cache and reloading the application

For developer issues, check the `FIXES_APPLIED.md` file for details on recent error fixes.
