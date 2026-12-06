# Google Drive OAuth Setup Guide

The Scan Mulcher app now uses Google Drive for cloud storage instead of Dropbox, providing a simpler user experience with no token copy-pasting required.

## Setup Instructions

### 1. Create a Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project (or select an existing one)
3. Name it "Scan Mulcher" (or your preferred name)

### 2. Enable Required APIs

1. In the Cloud Console, go to **APIs & Services > Library**
2. Search for and enable these APIs:
   - **Google Drive API** - Click "Enable"
   - **Google+ API** - Click "Enable"

### 3. Create OAuth 2.0 Credentials

1. Go to **APIs & Services > Credentials**
2. Click **+ Create Credentials > OAuth client ID**
3. If prompted, configure the OAuth consent screen first:
   - Choose **External** as the user type
   - Fill in required information:
     - App name: "Scan Mulcher"
     - Support email: (your email)
     - Add yourself as a test user under "Test users"
4. After configuring consent, create OAuth 2.0 credentials:
   - Application type: **Web application**
   - Name: "Scan Mulcher Web Client"
   - Authorized JavaScript origins:
     - `http://localhost:4200` (for development)
     - `https://yourdomain.com` (for production, replace with your domain)
   - Authorized redirect URIs:
     - `http://localhost:4200/callback` (for development)
     - `https://yourdomain.com/callback` (for production)
   - Click **Create**

5. Save your credentials:
   - Copy the **Client ID** (looks like: `xxxx-yyyy.apps.googleusercontent.com`)
   - You'll see a modal with your credentials - keep these safe

### 4. Create an API Key

1. Go to **APIs & Services > Credentials**
2. Click **+ Create Credentials > API Key**
3. Copy the generated API key

### 5. Update the Application Configuration

1. Open `src/app/services/google.config.ts`
2. Replace the placeholder values:
   ```typescript
   export const GOOGLE_CONFIG = {
     clientId: 'YOUR_CLIENT_ID_HERE.apps.googleusercontent.com',
     apiKey: 'YOUR_API_KEY_HERE',
     discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
     scopes: 'https://www.googleapis.com/auth/drive.file',
   };
   ```

### 6. Run the Application

```bash
npm start
```

The app will now prompt users to sign in with Google when they first visit the settings panel.

## User Experience

- When a user opens the app, they see a "Sign in with Google" button in the Settings panel
- Clicking it opens a Google sign-in popup
- After signing in, files are automatically saved to their Google Drive in a folder called "Scan Mulcher Goblin"
- Files are organized by year and month: `/Scan Mulcher Goblin/2026/01/`

## File Storage Structure

Each scan creates:
1. A folder with the scan timestamp (e.g., `scan-2026-12-06T13-05-00Z`)
2. Inside that folder:
   - `scan-2026-12-06T13-05-00Z.png` - The captured image
   - `scan-2026-12-06T13-05-00Z.json` - The OCR results

## Production Deployment

When deploying to production:

1. Update the authorized origins and redirect URIs in Google Cloud Console to your production domain
2. Replace `YOUR_CLIENT_ID_HERE` and `YOUR_API_KEY_HERE` with the actual values
3. Consider using environment variables or a backend service to manage credentials securely
4. The app works entirely in the browser - no backend token management needed

## Troubleshooting

- **"Google API not initialized"**: Wait a few seconds for Google API to load
- **"Sign in failed"**: Check that your Client ID is correct in `google.config.ts`
- **Files not appearing in Google Drive**: Check that the user is using their Google account that has Drive access
- **Permissions error**: The scope `https://www.googleapis.com/auth/drive.file` only allows access to files created by this app

## Switching Back to Dropbox

If needed to revert to Dropbox:

1. Update `src/app/app.config.ts` to use `DropboxStorageService` instead of `GoogleDriveStorageService`
2. Inject `DropboxTokenStoreService` and restore the old token management logic in `src/app/app.ts`
3. Update the HTML template back to show token input fields
