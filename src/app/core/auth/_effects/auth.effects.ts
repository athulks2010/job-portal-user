// Angular
import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
// RxJS
import { catchError, map, mergeMap, switchMap, take, tap } from 'rxjs/operators';
import { defer, Observable, of } from 'rxjs';
// NGRX
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Action, select, Store } from '@ngrx/store';
// Auth actions
import { AuthActionTypes, Login, Logout, PartnerLoad, UserLoad, UserModuleLoad, UserRequested } from '../_actions/auth.actions';
import { AuthService } from '../_services/auth.service';
import { AppState } from '../../reducers';
import { environment } from '../../../../environments/environment';
import { currentUser, isUserLoaded } from '../_selectors/auth.selectors';
import { EncryptionService } from '../../_base/crud';
import { NgxPermissionsService } from 'ngx-permissions';

@Injectable()
export class AuthEffects {

  private session: any = {
    userId: '',
    returnUrl: ''
  };

  constructor(private actions$: Actions,
    private router: Router,
    private auth: AuthService,
    private encryptionService: EncryptionService,
    private permissionsService: NgxPermissionsService,
    private store: Store<AppState>) {

    this.store.pipe(select(currentUser)).subscribe(res => {
      if (res) {
        this.session.userId = res?._id || null;
      }
    });

    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.session.returnUrl = event.url;
        if (this.session.returnUrl?.includes("auth")) {
          this.session.returnUrl = null;
        }
      }
    });
  }

  login$ = createEffect(() => this.actions$.pipe(
    ofType<Login>(AuthActionTypes.Login),
    tap(action => {
      localStorage.setItem(environment.accessTokenKey, action.payload.accessToken);
      localStorage.setItem(environment.refreshTokenKey, action.payload.refreshToken);
      this.store.dispatch(new UserRequested());
    }),
  ), { dispatch: false });

  logout$ = createEffect(() => this.actions$.pipe(
    ofType<Logout>(AuthActionTypes.Logout),
    tap(action => {
      localStorage.removeItem(environment.accessTokenKey);
      localStorage.removeItem(environment.refreshTokenKey);
      localStorage.removeItem(environment.userSession);
      this.permissionsService.flushPermissions();
      this.router.navigateByUrl('/');
    })
  ), { dispatch: false });

  loadUser$ = createEffect(() => this.actions$
    .pipe(
      ofType<UserRequested>(AuthActionTypes.UserRequested),
      mergeMap(() => this.auth.getUserByToken().pipe(
        switchMap(res => {
          const code = Number(res?.response?.code);
          if ((code === 200 || code === 201) && res?.data) {
            const userData: any = { ...res.data };
            const companyLookupId = userData.userId || userData._id;
            if (userData.userType === 'company' && !userData.companyName && companyLookupId) {
              return this.auth.getCompanyById(companyLookupId).pipe(
                map((compRes: any) => {
                  const companyName =
                    compRes?.data?.companyName ||
                    compRes?.data?.name ||
                    compRes?.companyName;
                  if (companyName) {
                    userData.companyName = companyName;
                  }
                  return userData;
                }),
                catchError(() => of(userData))
              );
            }
            return of(userData);
          }
          return of(null);
        }),
        tap(userData => {
          if (userData) {
            localStorage.setItem(environment.userSession, JSON.stringify(userData));
            this.store.dispatch(new UserLoad({ user: userData }));
            this.store.dispatch(new UserModuleLoad({ allModules: userData.role?.modules || [] }));
          } else {
            // Keep cached session on soft API failure; only log out if nothing to restore.
            if (!this.restoreCachedUser()) {
              this.logoutIfSessionMissing();
            }
          }
        }),
        catchError(() => {
          // Network / transient errors should not wipe a still-valid local session on reload.
          if (!this.restoreCachedUser()) {
            this.logoutIfSessionMissing();
          }
          return of(null);
        })
      ))
    ), { dispatch: false });

  init$: Observable<Action> = createEffect(() => defer(() => {
    const accessToken = localStorage.getItem(environment.accessTokenKey);
    const refreshToken = localStorage.getItem(environment.refreshTokenKey);
    if (accessToken) {
      return of(new Login({ accessToken, refreshToken }));
    }
    return of({ type: 'NO_ACTION' });
  }));

  private restoreCachedUser(): boolean {
    if (!localStorage.getItem(environment.accessTokenKey)) {
      return false;
    }
    try {
      const raw = localStorage.getItem(environment.userSession);
      if (!raw) {
        return false;
      }
      const user = JSON.parse(raw);
      if (!user) {
        return false;
      }
      this.store.dispatch(new UserLoad({ user }));
      this.store.dispatch(new UserModuleLoad({ allModules: user.role?.modules || [] }));
      return true;
    } catch {
      return false;
    }
  }

  private logoutIfSessionMissing(): void {
    this.store.pipe(select(isUserLoaded), take(1)).subscribe(loaded => {
      if (!loaded) {
        this.store.dispatch(new Logout({ type: 'expired' }));
      }
    });
  }
}
