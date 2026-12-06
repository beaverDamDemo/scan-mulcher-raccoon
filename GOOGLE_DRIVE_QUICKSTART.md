# Google Drive OAuth - Quick Start

## For Developers

### 1. Get Google Credentials
Visit [Google Cloud Console](https://console.cloud.google.com/) and follow [GOOGLE_DRIVE_SETUP.md](./GOOGLE_DRIVE_SETUP.md)

### 2. Update Configuration
Edit `src/app/services/google.config.ts`:
```typescript
export const GOOGLE_CONFIG = {
  clientId: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
  apiKey: 'YOUR_API_KEY',
  discoveryDocs: ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'],
  scopes: 'https://www.googleapis.com/auth/drive.file',
};
```

### 3. Run the App
```bash
npm start
```

## For Users

1. **Open the app** in your browser
2. **Click the ⚙ Settings button**
3. **Click "Sign in with Google"**
4. **Approve the permission request** in the popup
5. **Your profile will display** - you're ready to scan!
6. All scans are automatically saved to your Google Drive

## Troubleshooting

### "Google Drive OAuth is not configured"
- Developer needs to get Google credentials and update `google.config.ts`

### "Failed to load Google API"
- Check your internet connection
- Try refreshing the page

### "Sign in failed"
- Try signing in again
- Clear browser cache and try again
- Ensure you're using a Google account with Drive access

### Files not appearing in Google Drive
- Check that you're signed in (profile should show at top)
- Verify you have storage space in Google Drive
- Check folder: "Scan Mulcher Goblin" in your Drive root

## File Organization in Google Drive

```
Scan Mulcher Goblin/
├── 2026/
│   ├── 01/
│   │   └── scan-2026-01-15T10-30-45Z/
│   │       ├── scan-2026-01-15T10-30-45Z.png
│   │       └── scan-2026-01-15T10-30-45Z.json
│   └── 02/
│       └── scan-2026-02-20T14-22-10Z/
│           ├── scan-2026-02-20T14-22-10Z.png
│           └── scan-2026-02-20T14-22-10Z.json
```

## Privacy & Security

- ✅ Your files are stored only in YOUR Google Drive
- ✅ This app can only access files it creates
- ✅ No authentication tokens are stored permanently
- ✅ Sign out at any time to revoke app access
