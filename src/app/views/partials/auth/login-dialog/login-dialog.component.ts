import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { AuthService, Login } from '../../../../core/auth';
import { UserLoad, UserModuleLoad } from '../../../../core/auth/_actions/auth.actions';
import { AppState } from '../../../../core/reducers';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';

export interface LoginDialogData {
  mode?: 'login' | 'register';
  role?: 'job-seeker' | 'employer';
}

@Component({
  selector: 'app-login-dialog',
  templateUrl: './login-dialog.component.html',
  styleUrls: ['./login-dialog.component.scss']
})
export class LoginDialogComponent implements OnInit, OnDestroy {
  mode: 'login' | 'register' = 'login';
  selectedRole: 'job-seeker' | 'employer' = 'job-seeker';
  loginForm!: FormGroup;
  registerForm!: FormGroup;
  loading = false;
  showPassword = false;

  private subscriptions: Subscription[] = [];

  constructor(
    public dialogRef: MatDialogRef<LoginDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LoginDialogData | null,
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private store: Store<AppState>,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.mode = this.data?.mode === 'register' ? 'register' : 'login';
    this.selectedRole = this.data?.role === 'employer' ? 'employer' : 'job-seeker';
    this.initForms();
    this.applyEmployerValidators();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  private initForms(): void {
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

    this.registerForm = this.fb.group({
      companyName: [''],
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: [
        '',
        [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$')
        ]
      ],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  selectRole(role: 'job-seeker' | 'employer'): void {
    this.selectedRole = role;
    this.applyEmployerValidators();
  }

  switchMode(mode: 'login' | 'register'): void {
    this.mode = mode;
    this.showPassword = false;
  }

  private applyEmployerValidators(): void {
    const companyControl = this.registerForm?.get('companyName');
    if (!companyControl) {
      return;
    }
    if (this.selectedRole === 'employer') {
      companyControl.setValidators([Validators.required, Validators.minLength(2)]);
    } else {
      companyControl.clearValidators();
      companyControl.setValue('');
    }
    companyControl.updateValueAndValidity();
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  close(): void {
    this.dialogRef.close(false);
  }

  goToForgotPassword(): void {
    this.dialogRef.close(false);
    this.router.navigate(['/auth/forgot-password']);
  }

  hasError(form: FormGroup, controlName: string, errorType?: string): boolean {
    const control = form.get(controlName);
    if (!control) {
      return false;
    }
    if (errorType) {
      return control.hasError(errorType) && (control.dirty || control.touched);
    }
    return control.invalid && (control.dirty || control.touched);
  }

  onLoginSubmit(): void {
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
            this.layoutService.showActionNotification(
              MessageType.success,
              'Login Successful',
              'Welcome to Kerala Local Jobs!'
            );
            this.dialogRef.close(true);
            if (res.data?.userType === 'company') {
              this.router.navigateByUrl('/employer/dashboard');
            }
          } else {
            this.dialogRef.close(false);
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

  onRegisterSubmit(): void {
    if (this.registerForm.invalid) {
      Object.values(this.registerForm.controls).forEach((c) => c.markAsTouched());
      return;
    }

    this.loading = true;
    const values = this.registerForm.value;
    const payload = {
      name: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      password: values.password.trim(),
      isSuperAdmin: false
    };

    const sub = this.authService.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.layoutService.showActionNotification(
          MessageType.success,
          'Account Created',
          'Registration successful! Please sign in to continue.'
        );
        this.loginForm.patchValue({ email: payload.email, password: '' });
        this.mode = 'login';
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.loading = false;
        let errMsg = 'Failed to create account. Please try again.';
        if (err?.status === 409) {
          errMsg = 'An account with this email already exists. Please sign in.';
        } else if (err?.error?.message) {
          errMsg = Array.isArray(err.error.message)
            ? err.error.message.join(', ')
            : err.error.message;
        }
        this.layoutService.showActionNotification(
          MessageType.danger,
          'Registration Failed',
          errMsg
        );
        this.cdr.detectChanges();
      }
    });

    this.subscriptions.push(sub);
  }
}
