import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NavBarComponent } from './nav-bar.component';
import { Router, RouterModule, Routes } from '@angular/router';

@Component({ template: '' })
class RouteStubComponent {}

const testRoutes: Routes = [
  { path: '', component: RouteStubComponent },
  { path: 'about', component: RouteStubComponent },
  { path: 'about/team', component: RouteStubComponent },
  { path: 'blogs', component: RouteStubComponent },
  { path: 'blogs/:slug', component: RouteStubComponent },
  { path: 'blogs-old', component: RouteStubComponent },
  { path: 'code', component: RouteStubComponent },
  { path: 'code/:slug', component: RouteStubComponent },
  { path: 'videos', component: RouteStubComponent },
  { path: 'videos/:slug', component: RouteStubComponent },
  { path: 'contact', component: RouteStubComponent },
];

describe('NavBarComponent', () => {
  let component: NavBarComponent;
  let fixture: ComponentFixture<NavBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterModule.forRoot(testRoutes), NavBarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(NavBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the logo beside the wordmark, hidden from screen readers', () => {
    const home: HTMLAnchorElement =
      fixture.nativeElement.querySelector('a[href="/"]');
    const logo = home.querySelector('img');

    expect(logo?.getAttribute('src')).toBe('assets/brand/logo-white.svg');
    expect(logo?.getAttribute('alt')).toBe('');
    expect(home.textContent?.trim()).toBe('shivamnagpal.dev');
  });

  it('opens and closes the mobile menu when clicked', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector(
      'button[aria-label="Open menu"]',
    );

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Close menu');
    expect(fixture.nativeElement.querySelector('ul').classList).toContain(
      'flex',
    );

    button.click();
    fixture.detectChanges();
    expect(button.getAttribute('aria-label')).toBe('Open menu');
    expect(fixture.nativeElement.querySelector('ul').classList).toContain(
      'hidden',
    );
  });

  it('keeps each section active on its index and detail routes', async () => {
    const router = TestBed.inject(Router);
    const cases = [
      { url: '/blogs', active: 'Blogs' },
      { url: '/blogs/article', active: 'Blogs' },
      { url: '/videos', active: 'Videos' },
      { url: '/videos/tutorial', active: 'Videos' },
      { url: '/code', active: 'Code' },
      { url: '/code/logplay', active: 'Code' },
    ];

    for (const { url, active } of cases) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();

      expect(activeNavNames()).withContext(url).toEqual([active]);
    }
  });

  it('ignores query parameters, fragments and matrix parameters for navigation matching', async () => {
    const router = TestBed.inject(Router);
    const cases = [
      { url: '/blogs?page=2#results', active: 'Blogs' },
      { url: '/videos/tutorial?source=share#example', active: 'Videos' },
      { url: '/code;view=list/logplay', active: 'Code' },
      { url: '/contact?source=share#main-content', active: 'Contact' },
    ];

    for (const { url, active } of cases) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();

      expect(activeNavNames()).withContext(url).toEqual([active]);
    }
  });

  it('keeps page matching exact and respects section segment boundaries', async () => {
    const router = TestBed.inject(Router);
    const cases = [
      { url: '/about', active: ['About'] },
      { url: '/about/team', active: [] },
      { url: '/blogs-old', active: [] },
      { url: '/', active: [] },
    ];

    for (const { url, active } of cases) {
      await router.navigateByUrl(url);
      await fixture.whenStable();
      fixture.detectChanges();

      expect(activeNavNames()).withContext(url).toEqual(active);
    }
  });

  function activeNavNames(): string[] {
    const host: HTMLElement = fixture.nativeElement;
    return Array.from(host.querySelectorAll('a.nav-item.active')).map(
      (link) => link.textContent?.trim() ?? '',
    );
  }
});
