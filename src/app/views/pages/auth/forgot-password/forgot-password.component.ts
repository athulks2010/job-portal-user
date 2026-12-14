// Angular
import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// RxJS
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, tap } from 'rxjs/operators';
// Store
import { Store } from '@ngrx/store';
import { AppState } from '../../../../core/reducers';
// Layout
import { LayoutUtilsService, MessageType } from '../../../../core/_base/crud/';
// Auth
import { AuthDialogService, AuthService, Login } from '../../../../core/auth';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html'
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
	// Public params
	forgotForm: FormGroup;
	loading = false;
	sourceRole: 'job-seeker' | 'employer' = 'job-seeker';

  private subscriptions: Subscription[] = [];

	constructor(
		private router: Router,
		private route: ActivatedRoute,
		private auth: AuthService,
		private authDialog: AuthDialogService,
		private store: Store<AppState>,
		private fb: FormBuilder,
		private cdr: ChangeDetectorRef,
		private layoutService: LayoutUtilsService
	) {}

	ngOnInit(): void {
		// Clean navigation to forgot-password without any popup/alert message
		this.initLoginForm();
		this.subscriptions.push(
			this.route.queryParams.subscribe((params) => {
				this.sourceRole = params['role'] === 'employer' ? 'employer' : 'job-seeker';
			})
		);
	}

	goToLogin(): void {
		if (this.sourceRole === 'employer') {
			this.router.navigateByUrl('/auth/employer/login');
			return;
		}
		this.router.navigateByUrl('/').then(() => {
			this.authDialog.open('login');
		});
	}

	/**
	 * On destroy
	 */
	ngOnDestroy(): void {
		this.layoutService.showAlert();
		this.loading = false;
    this.subscriptions.forEach(el => el.unsubscribe());
	}

	initLoginForm() {
		this.forgotForm = this.fb.group({
			email: ['', Validators.compose([
				Validators.required,
				Validators.pattern("[a-zA-Z0-9._+-]{1,}@[a-zA-Z0-9.-]{2,}[.]{1}[a-zA-Z]{2,}")
			])
			]
		});
	}

	onSubmit() {
		const controls = this.forgotForm.controls;
		/** check form */
		if (this.forgotForm.invalid) {
			Object.keys(controls).forEach(controlName =>
				controls[controlName].markAsTouched()
			);
			return;
		}
		this.loading = true;

		const authData = {
			email: controls.email.value,
		};
    this.subscriptions.push(this.auth.forgotPassword(authData).subscribe(
      res => {
        this.loading = false;
        this.cdr.detectChanges();
        console.log(res);
        if (res.response.code === 201) {
          this.initLoginForm();
          // Inform the user with modern brand toast notification upon clicking reset button
          this.layoutService.showActionNotification(
            MessageType.success,
            'Reset Link Sent',
            'Password reset link has been sent to your email. Please check your inbox.'
          );
          setTimeout(() => {
            this.goToLogin();
          }, 3000);
        }
      },
      error => {
        this.loading = false;
        this.cdr.detectChanges();
        console.log(error);
        if (error.status === 404) {
          this.layoutService.showActionNotification(MessageType.danger, 'Account Not Found', 'No account found with this email address.');
        } else if (error.status === 403) {
          this.layoutService.showActionNotification(MessageType.warning, 'Account Suspended', 'Oops! Your account has been suspended. Contact admin to reactivate account.');
        } else {
          this.layoutService.showActionNotification(MessageType.danger, 'Request Failed', 'Something went wrong, please try again later.');
        }
      }
    ));
	}

	isControlHasError(controlName: string, validationType: string = undefined): boolean {
		const control = this.forgotForm.controls[controlName];
		if (!control) {
			return false;
		}
		if (validationType) {
			const result = control.hasError(validationType) && (control.dirty || control.touched);
			return result;
		}
		if (control.errors && (control.dirty || control.touched)) {
			return true;
		}
		return false;
	}
}
