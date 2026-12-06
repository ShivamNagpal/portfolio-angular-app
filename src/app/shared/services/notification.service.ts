import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatSnackBar } from '@angular/material/snack-bar';

export type NotificationKind = 'success' | 'error' | 'info';

export interface NotificationOptions {
  /** Positive auto-dismiss duration in milliseconds. */
  durationMs?: number;
}

export interface NotificationRequest extends NotificationOptions {
  message: string;
  kind?: NotificationKind;
}

const DEFAULT_DURATIONS: Record<NotificationKind, number> = {
  success: 3000,
  info: 3000,
  error: 5000,
};

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly isBrowser: boolean;

  constructor(
    private readonly snackBar: MatSnackBar,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  success(message: string, options: NotificationOptions = {}): void {
    this.show({ ...options, message, kind: 'success' });
  }

  error(message: string, options: NotificationOptions = {}): void {
    this.show({ ...options, message, kind: 'error' });
  }

  info(message: string, options: NotificationOptions = {}): void {
    this.show({ ...options, message, kind: 'info' });
  }

  /** Displays the newest notification, replacing any current snackbar. */
  show({ message, kind = 'info', durationMs }: NotificationRequest): void {
    if (!this.isBrowser) return;

    const duration =
      durationMs !== undefined && Number.isFinite(durationMs) && durationMs > 0
        ? durationMs
        : DEFAULT_DURATIONS[kind];

    this.snackBar.open(message, undefined, {
      duration,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      politeness: 'polite',
      panelClass: ['app-notification', `app-notification--${kind}`],
    });
  }
}
