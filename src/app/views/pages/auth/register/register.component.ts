import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthDialogService, AuthService } from '../../../../core/auth';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  encapsulation: ViewEncapsulation.None
})
export class RegisterComponent implements OnInit, OnDestroy {
  registerForm!: FormGroup;
  loading = false;
  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private authDialog: AuthDialogService,
    private layoutService: LayoutUtilsService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.registerForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.minLength(2)]],
      email: [
        '',
        [
          Validators.required,
          Validators.pattern('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$')
        ]
      ],
      countryCode: ['+91', [Validators.required, Validators.pattern(/^\+\d{1,4}$/)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{6,15}$/)]]
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }

  openSignIn(): void {
    this.router.navigateByUrl('/').then(() => {
      this.authDialog.open('login');
    });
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
      return;
    }

    this.loading = true;
    const values = this.registerForm.value;
    const payload = {
      companyName: values.companyName.trim(),
      email: values.email.trim().toLowerCase(),
      mobileNumber: {
        countryCode: values.countryCode.trim(),
        number: values.phoneNumber.trim()
      }
    };

    const sub = this.authService.registerCompany(payload).subscribe({
      next: (res: any) => {
        this.loading = false;
        const code = Number(res?.response?.code);
        if (code && code >= 400) {
          this.layoutService.showActionNotification(
            MessageType.danger,
            'Registration Failed',
            res?.response?.message || 'Failed to create company account.'
          );
          this.cdr.detectChanges();
          return;
        }
        this.layoutService.showActionNotification(
          MessageType.success,
          'Registration Successful',
          'Company account created! Check your email for login details.'
        );
        this.cdr.detectChanges();
        setTimeout(() => {
          this.openSignIn();
        }, 1200);
      },
      error: (err: any) => {
        this.loading = false;
        let errMsg = 'Failed to create company account. Please try again.';
        if (err?.status === 409) {
          errMsg = 'An account with this email already exists. Please sign in instead.';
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
        this.cdr.detectChanges();
      }
    });

    this.subscriptions.push(sub);
  }
}
