import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { AuthService, Login, UserLoad, UserModuleLoad } from '../../../../core/auth';
import { AppState } from '../../../../core/reducers';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';

@Component({
  selector: 'app-employer-login',
  templateUrl: './employer-login.component.html'
})
export class EmployerLoginComponent implements OnInit, OnDestroy {
  loginForm!: FormGroup;
  loading = false;
  passwordVisible = false;
  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private store: Store<AppState>,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      email: [
        '',
        [
          Validators.required,
          Validators.pattern('[a-zA-Z0-9._+-]{1,}@[a-zA-Z0-9.-]{2,}[.]{1}[a-zA-Z]{2,}')
        ]
      ],
      password: ['', [Validators.required]],
      remindMe: [false]
    });

    const accessToken = localStorage.getItem(environment.accessTokenKey);
    if (accessToken && accessToken.length > 0) {
      this.router.navigateByUrl('/employer/dashboard');
    }

    this.subscriptions.push(
      this.route.queryParams.subscribe((params) => {
        if (params['type'] === 'expired') {
          this.layoutService.showAlert(
            MessageType.info,
            'Active session has expired, please sign in again to continue.'
          );
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.layoutService.showAlert();
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  togglePassword(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  isControlHasError(controlName: string, errorType?: string): boolean {
    const control = this.loginForm.get(controlName);
    if (!control) return false;
    if (errorType) {
      return control.hasError(errorType) && (control.dirty || control.touched);
    }
    return control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      Object.values(this.loginForm.controls).forEach((c) => c.markAsTouched());
      return;
    }

    this.loading = true;
    const authData = {
      email: this.loginForm.value.email.trim(),
      password: this.loginForm.value.password
    };

    const sub = this.authService.login(authData).subscribe({
      next: (res: any) => {
        this.loading = false;
        const code = Number(res?.response?.code);
        if (code === 200 || code === 201) {
          if (!res.data?.firstTimeLogin) {
            localStorage.setItem(environment.accessTokenKey, res.data.accessToken);
            localStorage.setItem(environment.refreshTokenKey, res.data.refreshToken);
            localStorage.setItem(environment.userSession, JSON.stringify(res.data));
            this.store.dispatch(
              new Login({
                accessToken: res.data.accessToken,
                refreshToken: res.data.refreshToken
              })
            );
            this.store.dispatch(new UserLoad({ user: res.data }));
            this.store.dispatch(new UserModuleLoad({ allModules: res.data.role?.modules || [] }));
            this.router.navigateByUrl(
              res.data?.userType === 'company' ? '/employer/dashboard' : '/'
            );
            this.layoutService.showActionNotification(
              MessageType.success,
              'Login Successful',
              'Welcome to Kerala Local Jobs!'
            );
          } else {
            this.router.navigate(['/auth/change-password'], {
              queryParams: { token: res.data.accessToken, type: 'first-login' }
            });
          }
        } else {
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Login Failed',
            res?.response?.message || 'Unable to sign in.'
          );
        }
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        this.loading = false;
        let msg = 'Something went wrong, please try again later.';
        if (error?.status === 404) {
          msg = 'User does not exist';
        } else if (error?.status === 401) {
          msg = 'Incorrect email or password';
        } else if (error?.status === 403) {
          msg = 'Your account has been suspended. Contact administrator.';
        }
        this.layoutService.showActionNotification(MessageType.danger, 'Login Failed', msg);
        this.cdr.detectChanges();
      }
    });

    this.subscriptions.push(sub);
  }
}
