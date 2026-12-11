import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { select, Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { AppState } from '../../reducers';
import { currentUser } from '../_selectors/auth.selectors';

@Injectable({
  providedIn: 'root'
})
export class CompanyAuthGuard implements CanActivate {
  constructor(private store: Store<AppState>, private router: Router) {}

  canActivate(_route: ActivatedRouteSnapshot, _state: RouterStateSnapshot): Observable<boolean> {
    const hasToken = !!localStorage.getItem(environment.accessTokenKey);
    if (!hasToken) {
      this.router.navigateByUrl('/');
      return of(false);
    }

    const sessionUserType = this.getSessionUserType();
    if (sessionUserType) {
      const allowed = sessionUserType === 'company';
      if (!allowed) {
        this.router.navigateByUrl('/');
      }
      return of(allowed);
    }

    return this.store.pipe(
      select(currentUser),
      take(1),
      map((user: any) => user?.userType === 'company'),
      tap((allowed) => {
        if (!allowed) {
          this.router.navigateByUrl('/');
        }
      })
    );
  }

  private getSessionUserType(): string | null {
    const rawSession = localStorage.getItem(environment.userSession);
    if (!rawSession) {
      return null;
    }
    try {
      return JSON.parse(rawSession)?.userType || null;
    } catch {
      return null;
    }
  }
}
