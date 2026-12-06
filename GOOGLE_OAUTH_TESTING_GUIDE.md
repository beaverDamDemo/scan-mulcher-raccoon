# Google Drive OAuth Integration - Testing Guide

## What We've Implemented

1. **Replaced deprecated Google API (gapi.auth2) with modern Google Sign-In OAuth 2.0 flow**
   - File: `src/app/services/google-drive-auth.service.ts`
   - Uses `google.accounts.oauth2.initTokenClient()` for OAuth 2.0 token flow
   - Automatically fetches user info after successful sign-in

2. **Updated Google Drive Storage Service to use Fetch API**
   - File: `src/app/services/google-drive-storage.service.ts`
   - Removed dependency on deprecated `gapi.client.drive` library
   - Uses modern Fetch API with Bearer token authentication
   - Properly handles Google Drive API calls for uploading files

3. **Updated HTML index.html**
   - Removed deprecated `https://apis.google.com/js/api.js` script
   - Kept only the modern `https://accounts.google.com/gsi/client` script

4. **Google Cloud Console Configuration**
   - Configured OAuth 2.0 credentials with:
     - **Authorized JavaScript origins**: 
       - `http://localhost:4200` (development)
       - `https://scan-mulcher-raccoon.vercel.app` (production)
     - **Authorized redirect URIs**:
       - `http://localhost:4200/callback`
       - `https://scan-mulcher-raccoon.vercel.app/callback`

## Configuration Values

The application uses the following credentials from `src/app/services/google.config.ts`:
- **Client ID**: `601306866996-sh02hmvib80lka2rs8frbk0bdllekqtv.apps.googleusercontent.com`
- **API Key**: `AIzaSyDQoWZmJpzYCCOifh3pcmefmDYwNytmX_s`
- **OAuth Scope**: `https://www.googleapis.com/auth/drive.file`

## Testing in a Real Browser

The OAuth flow requires a proper browser environment (not an automation/testing environment). To test:

1. **Open the application** in your browser:
   - **Development**: `http://localhost:4200`
   - **Production**: `https://scan-mulcher-raccoon.vercel.app`

2. **Click "Sign in with Google" button** in the Settings panel

3. **A popup window should open** showing the Google Sign-In screen

4. **Sign in with your Google account**

5. **Grant permission** for the app to access your Google Drive

6. **You should see**:
   - "Signed in as [your email]" in the Settings panel
   - Camera and upload buttons should become enabled
   - You can now capture/upload images and save them to Google Drive

## How It Works

### Sign-In Flow

1. User clicks "Sign in with Google" button
2. `signInWithGoogle()` method is called in the component
3. `GoogleDriveAuthService.signIn()` calls `tokenClient.requestAccessToken()`
4. Google OAuth popup opens (user must approve)
5. After successful authentication:
   - Access token is received in the callback
   - User info is fetched from Google API
   - `isSignedIn` signal is set to `true`
   - User info is displayed in the Settings panel

### File Upload Flow

1. User captures/uploads an image
2. OCR processing happens
3. User clicks "Save result"
4. `saveScan()` method calls `storageProvider.saveScan()`
5. For Google Drive:
   - Creates folder structure: `Scan Mulcher Goblin/YYYY/MM/`
   - Uploads PNG image with multipart upload
   - Uploads JSON result file with multipart upload
   - Returns save confirmation with file IDs

## Troubleshooting

### "Failed to sign in with Google" error

**Possible causes:**
1. Popup is blocked by browser
   - **Solution**: Allow popups for `localhost:4200` or the deployed URL
2. Google API scripts didn't load properly
   - **Solution**: Refresh the page and wait for Google scripts to load
3. OAuth consent screen not properly configured
   - **Solution**: Verify that you've completed the "Configure Consent Screen" step in Google Cloud Console

### Popup not opening

The OAuth flow requires the browser to open a popup. If using an automation/testing tool (like Playwright), popups might be blocked.

**Solution for testing**: Use a real browser session instead of automation tools, or configure the automation tool to allow popups.

### "Authorized JavaScript origins" or redirect URI error

This error means the URL in the browser's address bar doesn't match the configured OAuth origins.

**Solution**:
1. Go to: https://console.cloud.google.com/apis/credentials?project=scan-mulcher
2. Find and edit your OAuth 2.0 Client ID
3. Add both development and production URLs to:
   - Authorized JavaScript origins
   - Authorized redirect URIs
4. Save and try again

## Security Notes

- **No token is stored permanently**: Each session requires a fresh sign-in
- **Tokens are stored only in memory**: They're lost when the page is refreshed or closed
- **Scope is limited**: Only `drive.file` scope is used, which allows access only to files created by this app
- **API Key is restricted**: The API key can be restricted to specific APIs and application types

## Production Deployment

When deploying to production:

1. The app is already configured with Vercel URL in OAuth origins
2. Users will sign in with their personal Google accounts
3. Files will be saved to their personal Google Drive
4. No backend token management is needed (everything happens in the browser)

## Files Modified

1. `src/index.html` - Removed deprecated gapi script
2. `src/app/services/google-drive-auth.service.ts` - Implemented modern OAuth flow
3. `src/app/services/google-drive-storage.service.ts` - Updated to use Fetch API
4. `src/app/services/google.config.ts` - Contains OAuth configuration (already updated)

## Next Steps

After testing the OAuth flow with a real browser:

1. Verify that sign-in works correctly
2. Test file upload to Google Drive
3. Verify files appear in the correct folder structure in Google Drive
4. Test sign-out functionality
5. Test the app on the production deployment URL
