import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthDialogService } from '../../../core/auth';

@Component({
  selector: 'app-dashboard-topbar',
  templateUrl: './dashboard-topbar.component.html',
  styleUrls: ['./dashboard-topbar.component.scss']
})
export class DashboardTopbarComponent implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  isLoggedIn = false;
  userName = 'Invision';

  constructor(private router: Router, private authDialog: AuthDialogService) {}

  ngOnInit(): void {
    this.isLoggedIn = !!localStorage.getItem(environment.accessTokenKey);
    const rawUser = localStorage.getItem(environment.userSession);
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        if (parsed?.name) {
          this.userName = parsed.name;
        }
      } catch {
        // Keep default display name
      }
    }
  }

  onToggleSidebar(): void {
    this.toggleSidebar.emit();
  }

  openLoginDialog(): void {
    this.authDialog.open('login', 'employer');
  }

  logout(): void {
    localStorage.removeItem(environment.accessTokenKey);
    localStorage.removeItem(environment.refreshTokenKey);
    localStorage.removeItem(environment.userSession);
    this.router.navigateByUrl('/');
  }
}
