import { ChangeDetectorRef, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../../core/auth';
import { LayoutUtilsService, MessageType } from '../../../../../core/_base/crud';

@Component({
  selector: 'app-job-seeker-register',
  templateUrl: './job-seeker-register.component.html',
  styleUrls: ['./job-seeker-register.component.scss']
})
export class JobSeekerRegisterComponent implements OnInit, OnDestroy {
  @Output() registered = new EventEmitter<string>();
  @Output() switchToLogin = new EventEmitter<void>();

  registerForm!: FormGroup;
  loading = false;
  showPassword = false;
  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef
  ) {}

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
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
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

  hasError(controlName: string, errorType?: string): boolean {
    const control = this.registerForm.get(controlName);
    if (!control) return false;
    if (errorType) {
      return control.hasError(errorType) && (control.dirty || control.touched);
    }
    return control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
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
        this.registered.emit(payload.email);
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
