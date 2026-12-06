import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BUILD_INFO } from './build-info';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  host: {
    class: 'block min-h-screen',
  },
  template: `
    <router-outlet />
    <footer class="app-footer">
      <div class="app-footer__content">
        <span class="font-semibold">Scan Mulcher</span>
        <span class="text-white/80">Scansioni e ricerca ricambi</span>
        @if (buildDate) {
        <span class="text-white/60 text-sm">Build: {{ buildDate }}</span>
        <span class="text-white/60 text-sm">({{ buildTimestamp }})</span>
        }
      </div>
    </footer>
  `,
  styleUrl: './app-shell.css',
})
export class AppShell {
  buildDate = this.formatBuildDate(BUILD_INFO.date);
  buildTimestamp = BUILD_INFO.timestamp;

  private formatBuildDate(dateStr: string): string {
    if (!dateStr || dateStr.includes('__BUILD')) {
      return '';
    }
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  }
}
