import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';

import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    snackBar = jasmine.createSpyObj<MatSnackBar>('MatSnackBar', ['open']);
    TestBed.configureTestingModule({
      providers: [
        { provide: MatSnackBar, useValue: snackBar },
        { provide: PLATFORM_ID, useValue: 'browser' },
      ],
    });
  });

  it('uses shared presentation and accessibility defaults', () => {
    TestBed.inject(NotificationService).show({ message: 'Saved.' });

    expect(snackBar.open).toHaveBeenCalledOnceWith('Saved.', undefined, {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      politeness: 'polite',
      panelClass: ['app-notification', 'app-notification--info'],
    });
  });

  it('applies success, error and info defaults consistently', () => {
    const notifications = TestBed.inject(NotificationService);

    notifications.success('Copied.');
    expect(snackBar.open).toHaveBeenCalledWith(
      'Copied.',
      undefined,
      jasmine.objectContaining({
        duration: 3000,
        panelClass: ['app-notification', 'app-notification--success'],
      }),
    );

    notifications.error('Could not copy.');
    expect(snackBar.open).toHaveBeenCalledWith(
      'Could not copy.',
      undefined,
      jasmine.objectContaining({
        duration: 5000,
        panelClass: ['app-notification', 'app-notification--error'],
      }),
    );

    notifications.info('Updated.');
    expect(snackBar.open).toHaveBeenCalledWith(
      'Updated.',
      undefined,
      jasmine.objectContaining({
        duration: 3000,
        panelClass: ['app-notification', 'app-notification--info'],
      }),
    );
  });

  it('supports a caller-specified auto-dismiss duration', () => {
    TestBed.inject(NotificationService).success('Saved.', {
      durationMs: 4500,
    });

    expect(snackBar.open).toHaveBeenCalledWith(
      'Saved.',
      undefined,
      jasmine.objectContaining({ duration: 4500 }),
    );
  });

  it('falls back to a finite duration for invalid overrides', () => {
    const notifications = TestBed.inject(NotificationService);

    for (const durationMs of [0, -1, NaN, Infinity]) {
      notifications.error('Failed.', { durationMs });
      expect(snackBar.open.calls.mostRecent().args[2]?.duration)
        .withContext(String(durationMs))
        .toBe(5000);
    }
  });

  it('submits new messages immediately for replacement', () => {
    const notifications = TestBed.inject(NotificationService);

    notifications.success('First.');
    notifications.info('Second.');

    expect(snackBar.open.calls.allArgs().map(([message]) => message)).toEqual([
      'First.',
      'Second.',
    ]);
  });

  it('does not display notifications during server rendering', () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const notifications = TestBed.inject(NotificationService);

    notifications.success('Copied.');
    notifications.error('Failed.');
    notifications.info('Updated.');

    expect(snackBar.open).not.toHaveBeenCalled();
  });
});
