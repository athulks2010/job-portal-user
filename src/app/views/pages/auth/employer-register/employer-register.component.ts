import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../../core/auth';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';

@Component({
  selector: 'app-employer-register',
  templateUrl: './employer-register.component.html'
})
export class EmployerRegisterComponent implements OnInit, OnDestroy {
  registerForm!: FormGroup;
  loading = false;
  passwordVisible = false;
  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.minLength(2)]],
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
    this.passwordVisible = !this.passwordVisible;
  }

  isControlHasError(controlName: string, errorType?: string): boolean {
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
          'Registration Successful',
          'Company account created! Redirecting to Employer Sign In...'
        );
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/auth/employer/login']);
        }, 1200);
      },
      error: (err: any) => {
        this.loading = false;
        let errMsg = 'Failed to create company account. Please try again.';
        if (err?.status === 409) {
          errMsg = 'An account with this email already exists. Please sign in instead.';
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
