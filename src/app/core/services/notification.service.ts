import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'warning' | 'danger' | 'info';

export interface AppNotification {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private nextId = 1;
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private readonly _notifications = signal<AppNotification[]>([]);

  readonly notifications = this._notifications.asReadonly();

  show(type: NotificationType, title: string, message: string, durationMs = 4000): number {
    const id = this.nextId++;
    const notification: AppNotification = { id, type, title, message };

    this._notifications.update((items) => [...items, notification]);

    if (durationMs > 0) {
      const timer = setTimeout(() => this.dismiss(id), durationMs);
      this.timers.set(id, timer);
    }

    return id;
  }

  success(title: string, message: string, durationMs = 4000): number {
    return this.show('success', title, message, durationMs);
  }

  warning(title: string, message: string, durationMs = 4000): number {
    return this.show('warning', title, message, durationMs);
  }

  danger(title: string, message: string, durationMs = 4500): number {
    return this.show('danger', title, message, durationMs);
  }

  info(title: string, message: string, durationMs = 3500): number {
    return this.show('info', title, message, durationMs);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this._notifications.update((items) => items.filter((item) => item.id !== id));
  }

  clearAll(): void {
    for (const timer of this.timers.values()) {
      clearTimeout(timer);
    }
    this.timers.clear();
    this._notifications.set([]);
  }
}
