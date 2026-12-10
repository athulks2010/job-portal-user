import { Component } from '@angular/core';
import { LanguageService } from '../../../../core/_base/layout/services/language.service';

@Component({
  selector: 'app-languages',
  templateUrl: './languages.component.html',
})
export class LanguagesComponent {
  constructor(private languageService: LanguageService) {}

  changeLanguage(language: string) {
    this.languageService.setLanguage(language);
    console.log('selected language', language)
  }
}
