import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { GOOGLE_CONFIG } from './google.config';

declare global {
  interface Window {
    gapi?: any;
    google?: any;
  }
}

export interface GoogleUser {
  id: string;
  name: string;
  email: string;
  image: string;
}

@Injectable({ providedIn: 'root' })
export class GoogleDriveAuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isSignedIn = signal(false);
  private readonly currentUser = signal<GoogleUser | null>(null);
  private initialized = signal(false);
  private initError = signal<string | null>(null);
  private tokenClient: any = null;
  private accessToken: string | null = null;

  readonly isAuthenticated = computed(() => this.isSignedIn());
  readonly user = computed(() => this.currentUser());
  readonly error = computed(() => this.initError());

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.validateConfiguration();
      this.initializeGoogleAPI();
    }
  }

  private validateConfiguration(): void {
    if (
      GOOGLE_CONFIG.clientId.includes('YOUR_') ||
      GOOGLE_CONFIG.apiKey.includes('YOUR_')
    ) {
      this.initError.set(
        'Google Drive OAuth is not configured. Please follow the GOOGLE_DRIVE_SETUP.md guide.',
      );
    }
  }

  private initializeGoogleAPI(): void {
    if (this.initError()) {
      return;
    }

    // Load Google Sign-In library
    this.ensureGoogleScriptLoaded();
  }

  private ensureGoogleScriptLoaded(): void {
    // Check if google.accounts is already available
    if (window.google?.accounts?.oauth2) {
      this.initializeSignIn();
      return;
    }

    // Load Google Sign-In library
    if (!window.google?.accounts) {
      const signInScript = document.createElement('script');
      signInScript.src = 'https://accounts.google.com/gsi/client';
      signInScript.async = true;
      signInScript.defer = true;
      signInScript.onload = () => {
        // Give the script a moment to initialize
        setTimeout(() => this.initializeSignIn(), 100);
      };
      signInScript.onerror = () => {
        this.initError.set('Failed to load Google Sign-In. Check your internet connection.');
      };
      document.head.appendChild(signInScript);
    } else {
      this.initializeSignIn();
    }
  }

  private initializeSignIn(): void {
    if (!window.google?.accounts?.oauth2) {
      // Try again after a delay
      setTimeout(() => this.initializeSignIn(), 500);
      return;
    }

    try {
      this.tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CONFIG.clientId,
        scope: GOOGLE_CONFIG.scopes,
        callback: (response: any) => {
          if (response.access_token) {
            this.accessToken = response.access_token;
            this.isSignedIn.set(true);
            // Fetch user info using the access token
            this.fetchUserInfo(response.access_token);
          } else if (response.error) {
            this.initError.set(`Google Sign-In error: ${response.error}`);
          }
        },
        error_callback: (error: any) => {
          this.initError.set(`Google Sign-In initialization error: ${JSON.stringify(error)}`);
          console.error('Google Sign-In error:', error);
        },
      });

      this.initialized.set(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.initError.set(`Failed to initialize Google Sign-In: ${message}`);
      console.error('Failed to initialize Google Sign-In:', error);
    }
  }

  async signIn(): Promise<void> {
    if (this.initError()) {
      throw new Error(this.initError() || 'Google API not configured');
    }

    if (!this.initialized()) {
      throw new Error('Google Sign-In not initialized. Please wait a moment and try again.');
    }

    if (!this.tokenClient) {
      throw new Error('Token client not available. Please refresh the page and try again.');
    }

    try {
      // Request access token
      this.tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (error) {
      console.error('Sign-in failed:', error);
      throw error;
    }
  }

  async signOut(): Promise<void> {
    if (this.accessToken && window.google?.accounts?.id) {
      try {
        window.google.accounts.id.revoke(this.accessToken);
      } catch (error) {
        console.error('Error revoking token:', error);
      }
      this.accessToken = null;
    }
    this.handleSignOut();
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  private async fetchUserInfo(accessToken: string): Promise<void> {
    try {
      const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch user info: ${response.statusText}`);
      }

      const userInfo = await response.json();
      this.currentUser.set({
        id: userInfo.id,
        name: userInfo.name,
        email: userInfo.email,
        image: userInfo.picture,
      });
    } catch (error) {
      console.error('Failed to fetch user info:', error);
      this.initError.set('Failed to fetch user information.');
    }
  }

  private handleSignOut(): void {
    this.currentUser.set(null);
    this.isSignedIn.set(false);
  }
}
