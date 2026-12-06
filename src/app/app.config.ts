import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { GoogleDriveStorageService } from './services/google-drive-storage.service';
import { STORAGE_PROVIDER } from './services/storage-provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideClientHydration(),
    {
      provide: STORAGE_PROVIDER,
      useExisting: GoogleDriveStorageService,
    },
  ]
};
