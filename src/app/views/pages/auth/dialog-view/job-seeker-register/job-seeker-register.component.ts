import { ChangeDetectorRef, Component, EventEmitter, NgZone, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { environment } from '../../../../../../environments/environment';
import { AuthService, Login, UserLoad, UserModuleLoad } from '../../../../../core/auth';
import { AppState } from '../../../../../core/reducers';
import { LayoutUtilsService, MessageType } from '../../../../../core/_base/crud';

@Component({
  selector: 'app-job-seeker-register',
  templateUrl: './job-seeker-register.component.html',
  styleUrls: ['./job-seeker-register.component.scss']
})
export class JobSeekerRegisterComponent implements OnInit, OnDestroy {
  @Output() registered = new EventEmitter<string>();
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() switchToLogin = new EventEmitter<void>();

  step: 'form' | 'otp' = 'form';
  registeredEmail = '';
  resendCooldown = 0;

  registerForm!: FormGroup;
  otpForm!: FormGroup;
  loading = false;
  resending = false;
  showPassword = false;

  private subscriptions: Subscription[] = [];
  private cooldownTimer: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private store: Store<AppState>,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(3)]],
      email: [
        '',
        [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$')
        ]
      ],
      countryCode: ['+91', [Validators.required, Validators.pattern(/^\+\d{1,4}$/)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{6,15}$/)]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{4}$/)]]
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
    this.clearCooldownTimer();
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  continueWithGoogle(): void {
    this.layoutService.showActionNotification(
      MessageType.info,
      'Continue with Google',
      'Google OAuth is ready to connect with your Google Client ID.'
    );
  }

  hasError(form: FormGroup, controlName: string, errorType?: string): boolean {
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

  onSubmit(): void {
    // Normalize whitespace/digits before checking validity
    const rawEmail = String(this.registerForm.get('email')?.value || '').trim();
    const rawPhone = String(this.registerForm.get('phoneNumber')?.value || '').replace(/\D/g, '');
    let rawCode = String(this.registerForm.get('countryCode')?.value || '+91').trim();
    if (rawCode && !rawCode.startsWith('+')) {
      rawCode = `+${rawCode}`;
    }
    this.registerForm.patchValue(
      { email: rawEmail, phoneNumber: rawPhone, countryCode: rawCode },
      { emitEvent: false }
    );
    this.registerForm.updateValueAndValidity();

    if (this.registerForm.invalid) {
      Object.values(this.registerForm.controls).forEach((c) => c.markAsTouched());
      this.layoutService.showActionNotification(
        MessageType.warning,
        'Form Incomplete',
        'Please fill in all required fields correctly before continuing.'
      );
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    const values = this.registerForm.value;
    const payload = {
      name: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      mobileNumber: {
        countryCode: values.countryCode.trim(),
        number: values.phoneNumber.trim()
      },
      password: values.password.trim()
    };

    const sub = this.authService.registerJobseeker(payload).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          this.loading = false;
          const code = Number(res?.response?.code);
          if (code && code >= 400) {
            this.layoutService.showActionNotification(
              MessageType.danger,
              'Registration Failed',
              res?.response?.message || 'Unable to send OTP.'
            );
            this.cdr.detectChanges();
            return;
          }
          this.registeredEmail = payload.email;
          this.step = 'otp';
          this.startCooldown(60);
          this.layoutService.showActionNotification(
            MessageType.success,
            'OTP Sent',
            `We sent a 4-digit verification code to ${this.registeredEmail}.`
          );
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.ngZone.run(() => {
          this.loading = false;
          let errMsg = 'Failed to create account. Please try again.';
          if (err?.status === 409) {
            errMsg = 'An account with this email already exists. Please sign in.';
          } else if (err?.error?.response?.message) {
            errMsg = err.error.response.message;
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
      email: this.registeredEmail,
      otp: String(this.otpForm.value.otp).trim()
    };

    const sub = this.authService.verifyJobseekerOtp(payload).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          this.loading = false;
          const data = res?.data;
          if (data?.accessToken) {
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
            this.loginSuccess.emit();
            this.layoutService.showActionNotification(
              MessageType.success,
              'Registration Complete',
              'Your account is verified. Welcome to Kerala Local Jobs!'
            );
          } else {
            this.layoutService.showActionNotification(
              MessageType.success,
              'OTP Verified',
              'Your account is verified. Please sign in to continue.'
            );
            this.registered.emit(this.registeredEmail);
          }
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      },
      error: (err: any) => {
        this.loading = false;
        const errMsg =
          err?.error?.response?.message ||
          (Array.isArray(err?.error?.message) ? err.error.message.join(', ') : err?.error?.message) ||
          'Invalid or expired OTP. Please try again.';
        this.layoutService.showActionNotification(
          MessageType.danger,
          'Verification Failed',
          errMsg
        );
        this.cdr.detectChanges();
      }
    });

    this.subscriptions.push(sub);
  }

  onResendOtp(): void {
    if (this.resendCooldown > 0 || this.resending || !this.registeredEmail) {
      return;
    }

    this.resending = true;
    const sub = this.authService.resendJobseekerOtp({ email: this.registeredEmail }).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.resending = false;
          this.startCooldown(60);
          this.layoutService.showActionNotification(
            MessageType.success,
            'OTP Resent',
            `A new 4-digit OTP has been sent to ${this.registeredEmail}.`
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
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Resend Failed',
            errMsg
          );
          this.cdr.markForCheck();
          this.cdr.detectChanges();
        });
      }
    });

    this.subscriptions.push(sub);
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
