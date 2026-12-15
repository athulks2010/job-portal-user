import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  NgZone,
  OnDestroy,
  OnInit,
  Output
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { AuthService, Login, UserLoad, UserModuleLoad } from '../../../../core/auth';
import { AppState } from '../../../../core/reducers';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  @Input() isDialog = false;
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() switchToRegister = new EventEmitter<void>();
  @Output() closeDialog = new EventEmitter<void>();

  step: 'login' | 'otp' = 'login';
  unverifiedEmail = '';
  resendCooldown = 0;

  loginForm!: FormGroup;
  otpForm!: FormGroup;
  loading = false;
  resending = false;
  showPassword = false;

  private subscriptions: Subscription[] = [];
  private cooldownTimer: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private store: Store<AppState>,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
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

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]]
    });

    if (!this.isDialog) {
      const accessToken = localStorage.getItem(environment.accessTokenKey);
      if (accessToken && accessToken.length > 0) {
        this.router.navigateByUrl('/');
        return;
      }

      this.subscriptions.push(
        this.route.queryParams.subscribe((params) => {
          if (params['type'] === 'expired') {
            this.layoutService.showAlert(
              MessageType.info,
              'Active session has expired, please login again to continue.'
            );
          } else if (params['type'] === 'unautherizedUser') {
            this.layoutService.showAlert(
              MessageType.warning,
              'Unauthorized! Your account has been suspended/deleted. Contact Admin to reactivate.'
            );
          }
        })
      );
    }
  }

  ngOnDestroy(): void {
    if (!this.isDialog) {
      this.layoutService.showAlert();
    }
    this.subscriptions.forEach((s) => s.unsubscribe());
    this.clearCooldownTimer();
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  hasError(controlName: string, errorType?: string, form: FormGroup = this.loginForm): boolean {
    const control = form.get(controlName);
    if (!control) return false;
    if (errorType) {
      return control.hasError(errorType) && (control.dirty || control.touched);
    }
    return control.invalid && (control.dirty || control.touched);
  }

  onOtpInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = (input.value || '').replace(/\D/g, '').slice(0, 4);
    if (digits !== input.value) {
      input.value = digits;
    }
    this.otpForm.get('otp')?.setValue(digits, { emitEvent: false });
  }

  goToForgotPassword(): void {
    if (this.isDialog) {
      this.closeDialog.emit();
    }
    this.router.navigate(['/auth/forgot-password']);
  }

  onRegisterClick(): void {
    if (this.isDialog) {
      this.switchToRegister.emit();
    } else {
      this.router.navigate(['/auth/register']);
    }
  }

  continueWithGoogle(): void {
    this.layoutService.showActionNotification(
      MessageType.info,
      'Continue with Google',
      'Google OAuth is ready to connect with your Google Client ID.'
    );
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      Object.values(this.loginForm.controls).forEach((c) => c.markAsTouched());
      return;
    }

    this.loading = true;
    const authData = {
      email: this.loginForm.value.email.trim().toLowerCase(),
      password: this.loginForm.value.password
    };

    const sub = this.authService.login(authData).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          const code = Number(res?.response?.code);
          if (code === 200 || code === 201) {
            if (res.data?.emailVerified === false && !res.data?.accessToken) {
              this.triggerOtpForUnverifiedEmail(authData.email);
              return;
            }
            this.loading = false;
            if (!res.data?.firstTimeLogin) {
              this.completeLogin(res.data);
            } else {
              if (this.isDialog) {
                this.closeDialog.emit();
              }
              this.router.navigate(['/auth/change-password'], {
                queryParams: { token: res.data.accessToken, type: 'first-login' }
              });
            }
          } else {
            this.loading = false;
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Login Failed',
              res?.response?.message || 'Unable to sign in.'
            );
          }
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      },
      error: (error: any) => {
        this.ngZone.run(() => {
          const serverMsg = error?.error?.response?.message || error?.error?.message || '';
          const isUnverifiedEmail =
            error?.status === 403 &&
            (error?.error?.requiresVerification ||
              error?.error?.errorCode === 'EMAIL_NOT_VERIFIED' ||
              /not verified|verify.*email|unverified/i.test(String(serverMsg)));

          if (isUnverifiedEmail) {
            this.triggerOtpForUnverifiedEmail(authData.email);
            return;
          }

          this.loading = false;
          let msg = 'Something went wrong, please try again later.';
          if (error?.status === 404) {
            msg = 'User does not exist';
          } else if (error?.status === 401) {
            msg = 'Incorrect email or password';
          } else if (error?.status === 403) {
            msg = serverMsg || 'Your account has been suspended. Contact administrator.';
          }
          this.layoutService.showActionNotification(MessageType.danger, 'Login Failed', msg);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      }
    });

    this.subscriptions.push(sub);
  }

  onVerifyOtp(): void {
    if (this.otpForm.invalid) {
      this.otpForm.get('otp')?.markAsTouched();
      return;
    }

    this.loading = true;
    const payload = {
      email: this.unverifiedEmail,
      otp: String(this.otpForm.value.otp).trim()
    };

    const sub = this.authService.verifyJobseekerOtp(payload).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          this.loading = false;
          if (res?.data?.accessToken) {
            this.completeLogin(res.data);
          } else {
            this.layoutService.showActionNotification(
              MessageType.success,
              'Email Verified',
              'Your email is verified! Please sign in to continue.'
            );
            this.step = 'login';
          }
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.ngZone.run(() => {
          this.loading = false;
          const errMsg =
            err?.error?.response?.message ||
            (Array.isArray(err?.error?.message) ? err.error.message.join(', ') : err?.error?.message) ||
            'Invalid or expired OTP. Please try again.';
          this.layoutService.showActionNotification(MessageType.danger, 'Verification Failed', errMsg);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      }
    });

    this.subscriptions.push(sub);
  }

  onResendOtp(): void {
    if (this.resendCooldown > 0 || this.resending || !this.unverifiedEmail) {
      return;
    }

    this.resending = true;
    const sub = this.authService.resendJobseekerOtp({ email: this.unverifiedEmail }).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.resending = false;
          this.startCooldown(60);
          this.layoutService.showActionNotification(
            MessageType.success,
            'OTP Resent',
            `A new 4-digit OTP has been sent to ${this.unverifiedEmail}.`
          );
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.ngZone.run(() => {
          this.resending = false;
          const errMsg =
            err?.error?.response?.message ||
            err?.error?.message ||
            'Could not resend OTP. Please try again.';
          this.layoutService.showActionNotification(MessageType.danger, 'Resend Failed', errMsg);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      }
    });

    this.subscriptions.push(sub);
  }

  private triggerOtpForUnverifiedEmail(email: string): void {
    this.layoutService.showActionNotification(
      MessageType.info,
      'Email Not Verified',
      'Your email is not verified. Sending a verification OTP to your email...'
    );

    const sub = this.authService.resendJobseekerOtp({ email }).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.loading = false;
          this.unverifiedEmail = email;
          this.step = 'otp';
          this.otpForm.reset();
          this.startCooldown(60);
          this.layoutService.showActionNotification(
            MessageType.success,
            'OTP Sent',
            `A 4-digit verification OTP has been sent to ${email}.`
          );
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.ngZone.run(() => {
          this.loading = false;
          const errMsg =
            err?.error?.response?.message ||
            err?.error?.message ||
            'Your email is not verified, and the OTP could not be sent. Please try again.';
          this.layoutService.showActionNotification(MessageType.danger, 'Verification Required', errMsg);
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      }
    });

    this.subscriptions.push(sub);
  }

  private completeLogin(data: any): void {
    localStorage.setItem(environment.accessTokenKey, data.accessToken);
    localStorage.setItem(environment.refreshTokenKey, data.refreshToken);
    localStorage.setItem(environment.userSession, JSON.stringify(data));
    this.store.dispatch(
      new Login({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken
      })
    );
    this.store.dispatch(new UserLoad({ user: data }));
    this.store.dispatch(new UserModuleLoad({ allModules: data.role?.modules || [] }));
    if (this.isDialog) {
      this.loginSuccess.emit();
    } else if (data?.userType !== 'company') {
      this.router.navigateByUrl('/');
    }
    this.layoutService.showActionNotification(
      MessageType.success,
      'Login Successful',
      'Welcome to Kerala Local Jobs!'
    );
    if (data?.userType === 'company') {
      this.router.navigateByUrl('/employer/dashboard');
    }
  }

  private startCooldown(seconds: number): void {
    this.clearCooldownTimer();
    this.resendCooldown = seconds;
    this.cooldownTimer = setInterval(() => {
      if (this.resendCooldown > 0) {
        this.resendCooldown -= 1;
        this.cdr.detectChanges();
      } else {
        this.clearCooldownTimer();
      }
    }, 1000);
  }

  private clearCooldownTimer(): void {
    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
      this.cooldownTimer = null;
    }
  }
}
