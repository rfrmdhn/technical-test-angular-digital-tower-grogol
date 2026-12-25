import { Component, ElementRef, HostListener, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.scss',
})
export class AppShellComponent {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);

  private readonly userMenuRef = viewChild<ElementRef<HTMLElement>>('userMenuRef');

  protected readonly sidebarOpen = signal(false);
  protected readonly userMenuOpen = signal(false);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  protected readonly currentPageTitle = computed(() => {
    const url = this.currentUrl();
    if (url.startsWith('/employees/add')) {
      return 'Add Employee';
    }
    if (/^\/employees\/[^/]+/.test(url)) {
      return 'Employee Detail';
    }
    return 'Employee Directory';
  });

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((open) => !open);
  }

  closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }

  logout(): void {
    this.closeSidebar();
    this.closeUserMenu();
    this.authService.logout();
    this.notificationService.info('Signed Out', 'You have been logged out safely.');
    this.router.navigate(['/login']);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const menuEl = this.userMenuRef()?.nativeElement;
    if (this.userMenuOpen() && menuEl && !menuEl.contains(event.target as Node)) {
      this.closeUserMenu();
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.userMenuOpen()) {
      this.closeUserMenu();
    }
    if (this.sidebarOpen()) {
      this.closeSidebar();
    }
  }
}
