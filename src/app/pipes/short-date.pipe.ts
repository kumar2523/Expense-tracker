import { Pipe, PipeTransform } from '@angular/core';

/**
 * Formats an ISO date string as "15-Aug"
 * Usage: {{ date | shortDate }}
 */
@Pipe({
  name: 'shortDate',
  standalone: true,
})
export class ShortDatePipe implements PipeTransform {
  private readonly months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  transform(value: string | null | undefined): string {
    if (!value) return '';
    const date = new Date(value);
    if (isNaN(date.getTime())) return value;
    return `${date.getDate().toString().padStart(2, '0')}-${this.months[date.getMonth()]}`;
  }
}
