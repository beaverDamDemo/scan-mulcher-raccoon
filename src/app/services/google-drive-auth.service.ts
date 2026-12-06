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
  private gapiInitialized = signal(false);
  private initError = signal<string | null>(null);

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

    // Load Google API script dynamically
    if (window.gapi) {
      this.loadGoogleAPI();
    } else {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.async = true;
      script.defer = true;
      script.onload = () => this.loadGoogleAPI();
      script.onerror = () => {
        this.initError.set('Failed to load Google API. Check your internet connection.');
      };
      document.head.appendChild(script);
    }

    // Also load Google Sign-In library
    if (!window.google?.accounts) {
      const signInScript = document.createElement('script');
      signInScript.src = 'https://accounts.google.com/gsi/client';
      signInScript.async = true;
      signInScript.defer = true;
      signInScript.onerror = () => {
        this.initError.set('Failed to load Google Sign-In. Check your internet connection.');
      };
      document.head.appendChild(signInScript);
    }
  }

  private loadGoogleAPI(): void {
    if (!window.gapi || this.initError()) return;

    window.gapi.load('client', async () => {
      try {
        await window.gapi.client.init({
          apiKey: GOOGLE_CONFIG.apiKey,
          discoveryDocs: GOOGLE_CONFIG.discoveryDocs,
          clientId: GOOGLE_CONFIG.clientId,
          scope: GOOGLE_CONFIG.scopes,
          hosted_domain: 'googleapis.com',
        });

        this.gapiInitialized.set(true);

        // Check if user is already signed in
        const authInstance = window.gapi.auth2.getAuthInstance();
        if (authInstance.isSignedIn.get()) {
          this.handleSignIn(authInstance.currentUser.get());
        }

        // Listen for sign-in state changes
        authInstance.isSignedIn.listen((isSignedIn: boolean) => {
          if (isSignedIn) {
            this.handleSignIn(authInstance.currentUser.get());
          } else {
            this.handleSignOut();
          }
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        this.initError.set(`Failed to initialize Google API: ${message}`);
        console.error('Failed to initialize Google API:', error);
      }
    });
  }

  async signIn(): Promise<void> {
    if (this.initError()) {
      throw new Error(this.initError() || 'Google API not configured');
    }

    if (!this.gapiInitialized()) {
      throw new Error('Google API not initialized. Please wait a moment and try again.');
    }

    try {
      const authInstance = window.gapi.auth2.getAuthInstance();
      const googleUser = await authInstance.signIn();
      this.handleSignIn(googleUser);
    } catch (error) {
      console.error('Sign-in failed:', error);
      throw error;
    }
  }

  async signOut(): Promise<void> {
    if (!this.gapiInitialized()) return;

    try {
      const authInstance = window.gapi.auth2.getAuthInstance();
      await authInstance.signOut();
      this.handleSignOut();
    } catch (error) {
      console.error('Sign-out failed:', error);
    }
  }

  getAccessToken(): string | null {
    if (!this.gapiInitialized() || !this.isSignedIn()) {
      return null;
    }

    try {
      const authInstance = window.gapi.auth2.getAuthInstance();
      const googleUser = authInstance.currentUser.get();
      return googleUser.getAuthResponse().id_token;
    } catch (error) {
      console.error('Failed to get access token:', error);
      return null;
    }
  }

  private handleSignIn(googleUser: any): void {
    const profile = googleUser.getBasicProfile();
    this.currentUser.set({
      id: profile.getId(),
      name: profile.getName(),
      email: profile.getEmail(),
      image: profile.getImageUrl(),
    });
    this.isSignedIn.set(true);
  }

  private handleSignOut(): void {
    this.currentUser.set(null);
    this.isSignedIn.set(false);
  }
}
