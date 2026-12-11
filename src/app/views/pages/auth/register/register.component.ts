import { Component, OnInit, OnDestroy, ChangeDetectorRef, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud';
import { AuthService } from '../../../../core/auth';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  encapsulation: ViewEncapsulation.None
})
export class RegisterComponent implements OnInit, OnDestroy {

  registerForm: FormGroup;
  loading: boolean = false;
  passwordType: string[] = ['password'];
  selectedRole: 'job-seeker' | 'employer' = 'job-seeker';
  rawRoles: any[] = [];
  private subscriptions: Subscription[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private layoutService: LayoutUtilsService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.subscriptions.push(
      this.route.queryParams.subscribe((params) => {
        if (params['role'] === 'employer' || params['role'] === 'job-seeker') {
          this.selectRole(params['role']);
        }
      })
    );
    this.loadRoles();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadRoles(): void {
    const token = localStorage.getItem(environment.accessTokenKey);
    // Only attempt if an active token is present to prevent 401 redirect
    if (!token) {
      return;
    }
    const sub = this.authService.getAllRoles().subscribe({
      next: (res: any[]) => {
        if (res && res.length > 0) {
          this.rawRoles = res;
        }
      },
      error: (err) => {
        console.warn('Optional roles not loaded for registration:', err);
      }
    });
    this.subscriptions.push(sub);
  }

  initForm(): void {
    this.registerForm = this.fb.group({
      companyName: [''],
      fullName: ['', Validators.compose([Validators.required, Validators.minLength(3)])],
      email: ['', Validators.compose([
        Validators.required,
        Validators.pattern('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$')
      ])],
      password: ['', Validators.compose([Validators.required, Validators.minLength(6)])],
      agreeTerms: [true, Validators.requiredTrue]
    });
  }

  selectRole(role: 'job-seeker' | 'employer'): void {
    this.selectedRole = role;
    const companyControl = this.registerForm.get('companyName');
    if (companyControl) {
      if (role === 'employer') {
        companyControl.setValidators([Validators.required, Validators.minLength(2)]);
      } else {
        companyControl.clearValidators();
        companyControl.setValue('');
      }
      companyControl.updateValueAndValidity();
    }
  }

  togglePassword(index: number): void {
    this.passwordType[index] = this.passwordType[index] === 'password' ? 'text' : 'password';
  }

  isControlHasError(controlName: string, validationType?: string): boolean {
    const control = this.registerForm.get(controlName);
    if (!control) return false;
    if (validationType) {
      return control.hasError(validationType) && (control.dirty || control.touched);
    }
    return control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
    const controls = this.registerForm.controls;
    if (this.registerForm.invalid) {
      Object.keys(controls).forEach(controlName => controls[controlName].markAsTouched());
      this.layoutService.showActionNotification(
        MessageType.warning,
        'Form Incomplete',
        'Please fill in all required fields correctly before submitting.'
      );
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    const formValues = this.registerForm.value;

    // Resolve role if available
    const matchedRole = this.rawRoles.find(r =>
      (r.name && /admin/i.test(r.name)) ||
      (r.roleName && /admin/i.test(r.roleName))
    ) || this.rawRoles[0];

    const payload: any = {
      name: formValues.fullName.trim(),
      email: formValues.email.trim().toLowerCase(),
      password: formValues.password.trim(),
      isSuperAdmin: false
    };

    if (matchedRole?._id) {
      payload.role = matchedRole._id;
    }

    const sub = this.authService.register(payload).subscribe({
      next: () => {
        this.loading = false;
        this.layoutService.showActionNotification(
          MessageType.success,
          'Registration Successful',
          'Account created successfully! Redirecting to login...'
        );
        this.cdr.detectChanges();
        setTimeout(() => {
          this.router.navigate(['/auth/login'], { queryParams: { role: this.selectedRole } });
        }, 1500);
      },
      error: (err) => {
        this.handleRegisterError(err);
      }
    });

    this.subscriptions.push(sub);
  }

  private handleRegisterError(err: any): void {
    this.loading = false;
    console.error('Registration error:', err);
    let errMsg = 'Failed to create account. Please try again.';
    if (err?.status === 409) {
      errMsg = 'An account with this email address already exists. Please sign in instead.';
    } else if (err?.error?.message) {
      errMsg = Array.isArray(err.error.message) ? err.error.message.join(', ') : err.error.message;
    } else if (err?.status === 0) {
      errMsg = 'Cannot reach the backend server. Please verify the API server is running.';
    }
    this.layoutService.showActionNotification(
      MessageType.danger,
      'Registration Failed',
      errMsg
    );
    this.cdr.detectChanges();
  }
}
