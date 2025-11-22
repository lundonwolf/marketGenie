# MarketGenie - AI Product Lister

MarketGenie is a professional "Studio" style web application that utilizes Google's Gemini 2.5 Flash model to instantly analyze product photos and generate high-quality, SEO-optimized listings for online marketplaces like eBay and Facebook Marketplace.

## ✨ Features

*   **AI Vision Analysis**: Upload photos to automatically detect item type, brand, color, condition, and visible defects.
*   **Smart Listing Generation**: Automatically writes compelling titles, descriptions, and fills in item specifics.
*   **Studio Interface**: A persistent sidebar layout designed for power sellers and high-volume listing.
*   **eBay Integration**: Post listings directly to eBay (Sandbox or Production) via the Inventory API.
*   **Data Export**: Copy formatted text to clipboard or export as JSON for other tools.
*   **Local Persistence**: API keys and settings are saved securely in your browser's LocalStorage.

## 🚀 Getting Started

### Prerequisites
*   **Node.js** (v18 or higher recommended)
*   **npm** (usually installed with Node.js)
*   **Google Gemini API Key** (Free to get at [aistudio.google.com](https://aistudio.google.com/))

### Installation

1.  **Install Dependencies**
    Open your terminal in the project folder and run:
    ```bash
    npm install
    ```

2.  **Configure Environment**
    Create a file named `.env` in the root directory (you can rename `.env.example`).
    Add your Google Gemini API Key:
    ```env
    API_KEY=your_actual_google_api_key_here
    ```

### Running the App

**Development Mode (Recommended)**
This runs the Vite development server with a built-in proxy to handle eBay CORS requests.
```bash
npm run dev
```
*   Open your browser to `http://localhost:5173`

**Production Build**
To simulate a production environment (or deploy to a server):
```bash
npm run build
npm start
```
*   This runs the `server.js` Express server which serves the static files and acts as the API proxy.
*   Open your browser to `http://localhost:3000`

## ⚙️ Configuration

### 1. Google Gemini API (Required)
This is required for the image analysis to work. It must be set in the `.env` file as shown above.

### 2. eBay Integration (Optional)
To use the "Post to eBay" feature, you need to configure your keys inside the application's **Settings** page.

*   **User Token**: A temporary OAuth token generated from the eBay Developer Portal.
*   **Environment**: Toggle between Sandbox (testing) and Production.

👉 **See [EBAY_SETUP_GUIDE.md](./EBAY_SETUP_GUIDE.md) for detailed steps on getting these keys.**

## 📂 Project Structure

*   `/src` - Main React application source code.
    *   `/components` - UI components (Sidebar, ListingEditor, etc.).
    *   `/services` - Logic for Gemini AI and eBay API interactions.
*   `server.js` - Express server for production serving and API proxying.
*   `vite.config.ts` - Vite configuration, including the dev server proxy.

## 🔧 Troubleshooting

**"API Key must be set when running in a browser"**
*   Ensure you have created the `.env` file.
*   Ensure the variable is named `API_KEY`.
*   Restart the server (`Ctrl+C` and `npm run dev`) after creating the file.

**"eBay API Failed: Invalid access token"**
*   eBay User Tokens expire every 2 hours. You likely need to generate a new one in the eBay Developer Portal.
*   Ensure you selected the `sell.inventory` scope when generating the token.

**"Network Error" or "Failed to fetch" when posting to eBay**
*   Ensure your local server is running. The app sends requests to `localhost` which then proxies them to eBay. direct requests from the browser to eBay are blocked by CORS.
