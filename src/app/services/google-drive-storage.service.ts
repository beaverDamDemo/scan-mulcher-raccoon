import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { GoogleDriveAuthService } from './google-drive-auth.service';
import { SaveScanPayload, SavedScanRecord, StorageProvider } from './storage-provider';

@Injectable({ providedIn: 'root' })
export class GoogleDriveStorageService implements StorageProvider {
  readonly name = 'Google Drive';

  private readonly platformId = inject(PLATFORM_ID);
  private readonly authService = inject(GoogleDriveAuthService);
  private googleDriveFolderId: string | null = null;

  async isConfigured(): Promise<boolean> {
    return this.authService.isAuthenticated();
  }

  async saveScan(payload: SaveScanPayload): Promise<SavedScanRecord> {
    if (!isPlatformBrowser(this.platformId)) {
      throw new Error('Google Drive uploads are only available in the browser.');
    }

    if (!this.authService.isAuthenticated()) {
      throw new Error('Please sign in with Google to enable cloud saves.');
    }

    try {
      // Ensure we have or create the app folder
      if (!this.googleDriveFolderId) {
        this.googleDriveFolderId = await this.getOrCreateAppFolder();
      }

      const folderPath = `/scan-mulcher-goblin/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}`;
      const scanFolderId = await this.getOrCreateFolder(this.googleDriveFolderId, payload.fileStem);

      // Upload image
      const imageFileId = await this.uploadFile(
        payload.image,
        `${payload.fileStem}.png`,
        scanFolderId,
        'image/png',
      );

      // Upload result JSON
      const resultBlob = new Blob([JSON.stringify(payload.result, null, 2)], {
        type: 'application/json',
      });
      const resultFileId = await this.uploadFile(resultBlob, `${payload.fileStem}.json`, scanFolderId, 'application/json');

      return {
        provider: this.name,
        folderPath,
        imagePath: `files/${imageFileId}`,
        resultPath: `files/${resultFileId}`,
        savedAt: new Date().toISOString(),
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Google Drive upload failed: ${errorMessage}`);
    }
  }

  private async getOrCreateAppFolder(): Promise<string> {
    const folderName = 'Scan Mulcher Goblin';

    // Search for existing folder
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
    )}&spaces=drive&fields=files(id,name)&pageSize=1`;

    const response = await this.makeAuthenticatedRequest(url);

    if (response.files && response.files.length > 0) {
      return response.files[0].id;
    }

    // Create new folder if it doesn't exist
    return this.createFolder(folderName, 'root');
  }

  private async getOrCreateFolder(parentId: string, folderName: string): Promise<string> {
    // Search for existing folder
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(
      `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and '${parentId}' in parents and trashed=false`
    )}&spaces=drive&fields=files(id,name)&pageSize=1`;

    const response = await this.makeAuthenticatedRequest(url);

    if (response.files && response.files.length > 0) {
      return response.files[0].id;
    }

    // Create new folder
    return this.createFolder(folderName, parentId);
  }

  private async createFolder(folderName: string, parentId: string): Promise<string> {
    const fileMetadata = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [parentId],
    };

    const response = await this.makeAuthenticatedRequest(
      'https://www.googleapis.com/drive/v3/files?fields=id',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fileMetadata),
      },
    );

    return response.id;
  }

  private async uploadFile(blob: Blob, fileName: string, parentId: string, mimeType: string): Promise<string> {
    const fileMetadata = {
      name: fileName,
      parents: [parentId],
    };

    const formData = new FormData();
    formData.append('metadata', new Blob([JSON.stringify(fileMetadata)], { type: 'application/json' }));
    formData.append('file', blob);

    const response = await this.makeAuthenticatedRequest(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',
      {
        method: 'POST',
        body: formData,
      },
    );

    return response.id;
  }

  private async makeAuthenticatedRequest(url: string, options?: RequestInit): Promise<any> {
    const accessToken = this.authService.getAccessToken();
    if (!accessToken) {
      throw new Error('No access token available. Please sign in with Google.');
    }

    const headers = new Headers(options?.headers || {});
    headers.set('Authorization', `Bearer ${accessToken}`);

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Google Drive API error (${response.status}): ${errorText}`);
    }

    return response.json();
  }
}
