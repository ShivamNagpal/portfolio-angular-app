import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  type IsActiveMatchOptions,
  RouterLink,
  RouterLinkActive,
} from '@angular/router';
import { NgClass } from '@angular/common';
import { MatIcon } from '@angular/material/icon';

const PAGE_MATCH: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  matrixParams: 'ignored',
  fragment: 'ignored',
};

const SECTION_MATCH: IsActiveMatchOptions = {
  ...PAGE_MATCH,
  paths: 'subset',
};

interface NavItem {
  name: string;
  path: string;
  match: IsActiveMatchOptions;
}

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, RouterLinkActive, NgClass, MatIcon],
  templateUrl: './nav-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './nav-bar.component.scss',
})
export class NavBarComponent {
  isOpen = signal(false);
  readonly navItems: NavItem[] = [
    { name: 'About', path: '/about', match: PAGE_MATCH },
    { name: 'Blogs', path: '/blogs', match: SECTION_MATCH },
    { name: 'Code', path: '/code', match: SECTION_MATCH },
    { name: 'Videos', path: '/videos', match: SECTION_MATCH },
    { name: 'Contact', path: '/contact', match: PAGE_MATCH },
  ];

  toggleNavBar() {
    this.isOpen.update((open) => !open);
  }

  closeNavBar(focusTarget?: HTMLButtonElement) {
    if (!this.isOpen()) return;

    this.isOpen.set(false);
    focusTarget?.focus();
  }
}
