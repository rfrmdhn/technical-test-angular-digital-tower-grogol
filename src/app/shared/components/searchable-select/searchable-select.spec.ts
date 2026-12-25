import { TestBed } from '@angular/core/testing';
import { EMPLOYEE_GROUPS } from '../../../core/models/employee.model';
import { SearchableSelectComponent } from './searchable-select';

describe('SearchableSelectComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchableSelectComponent],
    }).compileComponents();
  });

  it('should display all 10 groups and filter options as the user searches', () => {
    const fixture = TestBed.createComponent(SearchableSelectComponent);
    fixture.componentRef.setInput('options', EMPLOYEE_GROUPS);
    fixture.detectChanges();

    const trigger = fixture.nativeElement.querySelector('.select-trigger') as HTMLButtonElement;
    trigger.click();
    fixture.detectChanges();

    const allOptions = fixture.nativeElement.querySelectorAll('.option-item');
    expect(allOptions.length).toBe(10);

    const searchInput = fixture.nativeElement.querySelector('.search-input') as HTMLInputElement;
    searchInput.value = 'Security';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const filteredOptions = fixture.nativeElement.querySelectorAll('.option-item');
    expect(filteredOptions.length).toBe(1);
    expect(filteredOptions[0].textContent).toContain('Information Security');
  });
});
