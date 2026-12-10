import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { NgxPermissionsService } from 'ngx-permissions';

import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-auth',
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AuthComponent implements OnInit {

  currentYear: number = new Date().getFullYear();

  accessToken: string = localStorage.getItem(environment.accessTokenKey);

  constructor(private router: Router,
    private modulesService: NgxPermissionsService) {
  }

  ngOnInit(): void {
    if (this.accessToken && this.accessToken.length > 0) {
      this.router.navigateByUrl('/'); // Main page
    }
    this.modulesService.flushPermissions();
  }

  login() {
    localStorage.removeItem(environment.userSession);
    this.router.navigateByUrl('/auth/login');
  }

}
