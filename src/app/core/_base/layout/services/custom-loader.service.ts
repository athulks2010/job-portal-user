import { Injectable } from '@angular/core';
import { TranslateLoader } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { TRANSLATIONS } from 'src/assets/i18n/translations';

@Injectable({
  providedIn: 'root'
})
export class CustomLoaderService implements TranslateLoader {
  getTranslation(lang: string): Observable<any> {
    return of(TRANSLATIONS[lang] || TRANSLATIONS['en']); // Default to English if the language is not found
  }
}
