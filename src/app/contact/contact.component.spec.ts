import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Clipboard } from '@angular/cdk/clipboard';

import { ContactComponent } from './contact.component';
import { NotificationService } from '../shared/services/notification.service';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let clipboard: jasmine.SpyObj<Clipboard>;
  let notifications: jasmine.SpyObj<NotificationService>;

  beforeEach(async () => {
    clipboard = jasmine.createSpyObj<Clipboard>('Clipboard', ['copy']);
    notifications = jasmine.createSpyObj<NotificationService>(
      'NotificationService',
      ['success', 'error'],
    );
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [
        { provide: Clipboard, useValue: clipboard },
        { provide: NotificationService, useValue: notifications },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('confirms a successful copy through the shared notification service', () => {
    clipboard.copy.and.returnValue(true);

    fixture.nativeElement
      .querySelector('button[aria-label="Copy email address"]')
      .click();

    expect(clipboard.copy).toHaveBeenCalledOnceWith(component.email);
    expect(notifications.success).toHaveBeenCalledOnceWith(
      'Email address copied.',
    );
    expect(notifications.error).not.toHaveBeenCalled();
  });

  it('reports copy failure without showing success', () => {
    clipboard.copy.and.returnValue(false);

    fixture.nativeElement
      .querySelector('button[aria-label="Copy email address"]')
      .click();

    expect(notifications.error).toHaveBeenCalledOnceWith(
      'Could not copy. Please copy the address manually.',
    );
    expect(notifications.success).not.toHaveBeenCalled();
  });
});
