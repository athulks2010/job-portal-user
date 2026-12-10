import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject } from 'rxjs';
import { TRANSLATIONS } from 'src/assets/i18n/translations'; // Import the translations

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  private currentLanguage = new BehaviorSubject<string>('en'); // Default language
  currentLanguage$ = this.currentLanguage.asObservable();

  constructor(private translate: TranslateService) {
    this.translate.setDefaultLang('en'); 
    this.loadTranslations('en'); // Load default translations
  }

  setLanguage(language: string) {
    console.log('Language changed to:', language);
    this.translate.use(language);
    this.currentLanguage.next(language);
    this.loadTranslations(language); // Load new translations
  }

  private loadTranslations(language: string) {
    if (TRANSLATIONS[language]) {
      this.translate.setTranslation(language, TRANSLATIONS[language], true);
    }
  }
}
