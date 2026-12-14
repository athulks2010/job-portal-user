import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
// NGRX
import { select, Store } from '@ngrx/store';
// RxJS
import { Observable } from 'rxjs';
// State
import { AppState } from '../../../../core/reducers';
import { currentUser, Logout, User } from '../../../../core/auth';

import Swal from 'sweetalert2';

import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html'
})
export class ProfileComponent implements OnInit {

  user$: Observable<User>;
  user: User;

  constructor(private router: Router,
              private store: Store<AppState>) { }

  ngOnInit(): void {
    this.user$ = this.store.pipe(select(currentUser));
    this.user$.subscribe(data => {
      this.user = data;
    });
  }

  getDisplayName(user?: any): string {
    const u = user || this.getSessionUser();
    const raw =
      u?.userType === 'company'
        ? u?.companyName || u?.company?.companyName || u?.name || u?.email?.split('@')[0]
        : u?.name || u?.fullName || u?.email?.split('@')[0];
    return raw ? String(raw).trim() : 'Account';
  }

  getDisplayEmail(user?: any): string {
    const u = user || this.getSessionUser();
    return u?.email || '';
  }

  getRoleLabel(user?: any): string {
    return this.isCompany(user) ? 'Company' : 'Candidate';
  }

  getInitial(user?: any): string {
    const name = typeof user === 'string' ? user : this.getDisplayName(user);
    if (!name || !name.trim()) return 'U';
    return name.trim().charAt(0).toUpperCase();
  }

  private getSessionUser(): any {
    const rawSession = localStorage.getItem(environment.userSession);
    if (!rawSession) return null;
    try {
      return JSON.parse(rawSession);
    } catch {
      return null;
    }
  }

  isCompany(user?: any): boolean {
    if (user?.userType) {
      return user.userType === 'company';
    }
    return this.getSessionUser()?.userType === 'company';
  }

  isDashboardRoute(): boolean {
    return (this.router.url || '').startsWith('/employer');
  }

  /**
   * Logout the user
   */
  logout() {
    localStorage.removeItem(environment.accessTokenKey);
    localStorage.removeItem(environment.refreshTokenKey);
    localStorage.removeItem(environment.userSession);
    this.store.dispatch(new Logout());
  }

  lockScreen() {
    localStorage.setItem(environment.userSession, JSON.stringify(this.user));
    this.store.dispatch(new Logout());
  }

}
