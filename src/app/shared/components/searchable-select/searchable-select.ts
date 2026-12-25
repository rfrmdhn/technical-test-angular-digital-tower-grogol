import {
  Component,
  ElementRef,
  HostListener,
  computed,
  forwardRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-searchable-select',
  templateUrl: './searchable-select.html',
  styleUrl: './searchable-select.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SearchableSelectComponent),
      multi: true,
    },
  ],
})
export class SearchableSelectComponent implements ControlValueAccessor {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly options = input<readonly string[]>([]);
  readonly placeholder = input('Select an option');
  readonly searchPlaceholder = input('Search options...');
  readonly invalid = input(false);
  readonly inputId = input('searchable-select');

  protected readonly isOpen = signal(false);
  protected readonly searchTerm = signal('');
  protected readonly selectedValue = signal('');
  protected readonly isDisabled = signal(false);
  protected readonly activeIndex = signal(0);

  protected readonly filteredOptions = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const allOptions = this.options();
    if (!query) {
      return allOptions;
    }
    return allOptions.filter((opt) => opt.toLowerCase().includes(query));
  });

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.selectedValue.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  toggleDropdown(): void {
    if (this.isDisabled()) {
      return;
    }
    if (this.isOpen()) {
      this.closeDropdown();
    } else {
      this.openDropdown();
    }
  }

  openDropdown(): void {
    if (this.isDisabled()) {
      return;
    }
    this.isOpen.set(true);
    this.searchTerm.set('');
    this.activeIndex.set(0);
    queueMicrotask(() => {
      this.searchInput()?.nativeElement.focus();
    });
  }

  closeDropdown(): void {
    if (!this.isOpen()) {
      return;
    }
    this.isOpen.set(false);
    this.searchTerm.set('');
    this.onTouched();
  }

  onSearchChange(value: string): void {
    this.searchTerm.set(value);
    this.activeIndex.set(0);
  }

  selectOption(option: string): void {
    this.selectedValue.set(option);
    this.onChange(option);
    this.onTouched();
    this.isOpen.set(false);
    this.searchTerm.set('');
  }

  onSearchKeydown(event: KeyboardEvent): void {
    const items = this.filteredOptions();
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeDropdown();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (items.length > 0) {
        this.activeIndex.update((idx) => (idx + 1) % items.length);
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (items.length > 0) {
        this.activeIndex.update((idx) => (idx - 1 + items.length) % items.length);
      }
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const target = items[this.activeIndex()];
      if (target) {
        this.selectOption(target);
      }
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.isOpen() && !this.hostRef.nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }
}
