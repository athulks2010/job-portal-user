import { Component, OnInit } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { AuthDialogService } from '../../../core/auth';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss']
})

/**
 * Footer component
 */
export class FooterComponent implements OnInit {

  // set the currenr year
  year: number = new Date().getFullYear();
  version: String = environment.versionName;

  constructor(private authDialog: AuthDialogService) { }

  openAuthDialog(mode: 'login' | 'register' = 'login', role: 'job-seeker' | 'employer' = 'job-seeker'): void {
    this.authDialog.open(mode, role);
  }

  ngOnInit() {
  }

}
