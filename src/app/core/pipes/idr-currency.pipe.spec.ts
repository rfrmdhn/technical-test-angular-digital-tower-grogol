import { IdrCurrencyPipe } from './idr-currency.pipe';

describe('IdrCurrencyPipe', () => {
  const pipe = new IdrCurrencyPipe();

  it('should format numbers into Indonesian Rupiah format (Rp xx.xxx,xx)', () => {
    expect(pipe.transform(12500000)).toBe('Rp 12.500.000,00');
    expect(pipe.transform(750000.5)).toBe('Rp 750.000,50');
    expect(pipe.transform(0)).toBe('Rp 0,00');
  });

  it('should handle null, undefined, and invalid values gracefully', () => {
    expect(pipe.transform(null)).toBe('Rp 0,00');
    expect(pipe.transform(undefined)).toBe('Rp 0,00');
    expect(pipe.transform('not-a-number')).toBe('Rp 0,00');
  });
});
