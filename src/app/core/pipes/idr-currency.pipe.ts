import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'idrCurrency',
})
export class IdrCurrencyPipe implements PipeTransform {
  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') {
      return 'Rp 0,00';
    }

    const numeric = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(numeric)) {
      return 'Rp 0,00';
    }

    const isNegative = numeric < 0;
    const absolute = Math.abs(numeric);
    const [integerPart, decimalPart] = absolute.toFixed(2).split('.');
    const groupedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

    return `${isNegative ? '-' : ''}Rp ${groupedInteger},${decimalPart}`;
  }
}
