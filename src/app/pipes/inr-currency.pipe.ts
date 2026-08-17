import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats a number as Indian Rupees, e.g. 50000 -> ₹50,000
 * Usage: {{ amount | inrCurrency }}
 */
@Pipe({
  name: 'inrCurrency',
  standalone: true,
})
export class InrCurrencyPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '₹0';
    }
    const formatted = Math.abs(value).toLocaleString('en-IN', {
      maximumFractionDigits: 2,
    });
    return `${value < 0 ? '-' : ''}₹${formatted}`;
  }
}
