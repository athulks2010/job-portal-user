// Angular
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
// RxJS
import { Observable, of } from 'rxjs';
import { map, take, tap } from 'rxjs/operators';
// NGRX
import { select, Store } from '@ngrx/store';
// Auth reducers and selectors
import { AppState } from '../../../core/reducers/';
import { isLoggedIn } from '../_selectors/auth.selectors';
import { environment } from '../../../../environments/environment';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private store: Store<AppState>, private router: Router) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
    const hasToken = !!localStorage.getItem(environment.accessTokenKey);

    // Token in localStorage is the source of truth on reload (NgRx starts empty otherwise).
    if (!hasToken) {
      this.router.navigateByUrl('/auth/login');
      return of(false);
    }

    return this.store.pipe(
      select(isLoggedIn),
      take(1),
      map(loggedIn => loggedIn || hasToken),
      tap(ok => {
        if (!ok) {
          this.router.navigateByUrl('/auth/login');
        }
      })
    );
  }
}
