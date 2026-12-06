import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { Router, RouterModule } from '@angular/router';
import { routes } from './app-routing.module';
import { NavBarComponent } from './nav-bar/nav-bar.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { DataService } from './shared/services/data.service';
import {
  COMPANY_FIXTURES,
  PROJECT_FIXTURES,
  STUB_DATA_SERVICE,
} from './data/test-fixtures';

describe('AppComponent', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot(routes), NavBarComponent, FooterComponent],
      declarations: [AppComponent],
      providers: [{ provide: DataService, useValue: STUB_DATA_SERVICE }],
    }),
  );

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('renders lazy pages and updates navigation after route changes', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/code');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-code')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain(
      PROJECT_FIXTURES[0].title,
    );
    expect(
      fixture.nativeElement.querySelector('a[href="/code"]').classList,
    ).toContain('active');

    await router.navigateByUrl('/about');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-about')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain(
      COMPANY_FIXTURES[0].name,
    );
    expect(
      fixture.nativeElement.querySelector('a[href="/about"]').classList,
    ).toContain('active');
  });

  it('renders unknown paths and recovers to Home without retaining noindex', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/missing/nested-page?source=test');
    await fixture.whenStable();
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(router.url).toBe('/missing/nested-page?source=test');
    expect(host.querySelector('app-not-found h1')?.textContent).toContain(
      'Page not found',
    );
    expect(document.title).toBe('Page not found · Shivam Nagpal');
    expect(
      document.querySelector('meta[name="robots"]')?.getAttribute('content'),
    ).toBe('noindex');

    host.querySelector<HTMLAnchorElement>('app-not-found a[href="/"]')!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(router.url).toBe('/');
    expect(host.querySelector('app-home')).toBeTruthy();
    expect(host.querySelector('app-not-found')).toBeNull();
    expect(document.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('matches dynamic blog slugs before the wildcard without requiring a prerendered route entry', async () => {
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/blogs/published-after-build');

    const blogRoute = router.routerState.snapshot.root.firstChild;
    expect(blogRoute?.routeConfig?.path).toBe('blogs/:slug');
    expect(blogRoute?.paramMap.get('slug')).toBe('published-after-build');
  });
});
