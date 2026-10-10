import { Component, ChangeDetectionStrategy } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { Clipboard } from '@angular/cdk/clipboard';
import { NotificationService } from '../shared/services/notification.service';

@Component({
  selector: 'app-contact',
  imports: [NgOptimizedImage, MatIcon],
  templateUrl: './contact.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './contact.component.scss',
})
export class ContactComponent {
  readonly email: string = 'hi@shivamnagpal.dev';

  constructor(
    private clipboard: Clipboard,
    private notifications: NotificationService,
  ) {}

  copyEmail() {
    const copied = this.clipboard.copy(this.email);
    if (copied) {
      this.notifications.success('Email address copied.');
    } else {
      this.notifications.error(
        'Could not copy. Please copy the address manually.',
      );
    }
  }
}
