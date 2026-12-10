import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'camelToTitle'
})
export class CamelToTitlePipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return '';
    return value
      .replace(/([A-Z])/g, ' $1')              // add space before capital letters
      .replace(/^./, char => char.toUpperCase()); // capitalize first letter
  }
}
