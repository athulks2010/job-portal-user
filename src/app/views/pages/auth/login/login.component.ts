// Angular
import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
// RxJS
import { Subject, Subscription } from 'rxjs';
import { finalize, takeUntil, tap } from 'rxjs/operators';
// Store
import { Store } from '@ngrx/store';
import { AppState } from '../../../../core/reducers';
// Layout
import { EncryptionService, LayoutUtilsService, MessageType } from '../../../../core/_base/crud/';
// Auth
import { AuthService, Login } from '../../../../core/auth';

import { environment } from '../../../../../environments/environment';
import { UserLoad, UserModuleLoad } from 'src/app/core/auth/_actions/auth.actions';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent implements OnInit, OnDestroy {
  // Public params
  loginForm: FormGroup;
  loading = false;
  passwordType: string[] = ['password'];
  selectedRole: 'job-seeker' | 'employer' = 'job-seeker';
  DEMO: any = {};
  returnUrl: string;
  userId: string;

  private subscriptions: Subscription[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private auth: AuthService,
    private store: Store<AppState>,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
    private encryptionService: EncryptionService,
    private layoutService: LayoutUtilsService
  ) { }

  ngOnInit(): void {

    if (environment.production) {
      this.DEMO = {
        email: "",
        password: ""
      }
    } else {
      this.DEMO = {
        email: "",
        password: ""
        // email: "dotsadmin@viadots.com",
        // password: "Dots@123"
      }
    }
    this.initLoginForm();
    const accessToken = localStorage.getItem(environment.accessTokenKey);
    const user = localStorage.getItem(environment.userSession);
    this.subscriptions.push(this.route.queryParams.subscribe(params => {
      if (params.role === 'employer' || params.role === 'job-seeker') {
        this.selectedRole = params.role;
      }
      if (params.type === 'expired') {
        this.layoutService.showAlert(MessageType.info, "Active session has been expired, please login again to continue.");
      } else if (params.type === 'unautherizedUser') {
        this.layoutService.showAlert(MessageType.warning, "Unautherized! Your account has been suspended/deleted. Contact Admin to reactivate account.");
      } else if (params.type === 'unautherizedPartner') {
        this.layoutService.showAlert(MessageType.warning, "Unautherized! Partner account has been suspended/deleted. Contact Support to reactivate account.");
      } else if (accessToken && accessToken.length > 0) {
        // If user already has an active session, always redirect to home
        this.router.navigateByUrl('/');
        return;
      }
      if (params.session) {
        let session = this.encryptionService.decryptQuery(params.session);
        this.returnUrl = session.returnUrl;
        this.userId = session.userId;
        console.log(session);
      }
    }));
  }

  /**
   * On destroy
   */
  ngOnDestroy(): void {
    this.layoutService.showAlert();
    this.loading = false;
    this.subscriptions.forEach(el => el.unsubscribe());
  }

  selectRole(role: 'job-seeker' | 'employer'): void {
    this.selectedRole = role;
  }

  togglePassword(index) {
    if (this.passwordType[index] === 'password') {
      this.passwordType[index] = 'text';
    } else {
      this.passwordType[index] = 'password';
    }
  }

  initLoginForm() {
    this.loginForm = this.fb.group({
      email: [this.DEMO.email, Validators.compose([
        Validators.required,
        Validators.pattern("[a-zA-Z0-9._+-]{1,}@[a-zA-Z0-9.-]{2,}[.]{1}[a-zA-Z]{2,}")
      ])
      ],
      password: [this.DEMO.password, Validators.compose([
        Validators.required
      ])
      ],
      remindMe: [false, Validators.compose([])
      ],
    });
  }

  onSubmit() {
    const controls = this.loginForm.controls;
    /** check form */
    if (this.loginForm.invalid) {
      Object.keys(controls).forEach(controlName =>
        controls[controlName].markAsTouched()
      );
      return;
    }
    this.loading = true;
    const authData = {
      email: controls.email.value,
      password: controls.password.value
    };
    this.subscriptions.push(this.auth.login(authData).subscribe(
      res => {
        console.log(res);
        this.loading = false;
        this.cdr.detectChanges();
        const code = Number(res?.response?.code);
        if (code === 200 || code === 201) {
          if (!res.data.firstTimeLogin) {
            localStorage.setItem(environment.accessTokenKey, res.data.accessToken);
            localStorage.setItem(environment.refreshTokenKey, res.data.refreshToken);
            localStorage.setItem(environment.userSession, JSON.stringify(res.data));
            this.store.dispatch(new Login({ accessToken: res.data.accessToken, refreshToken: res.data.refreshToken }));
            this.store.dispatch(new UserLoad({ user: res.data }));
            this.store.dispatch(new UserModuleLoad({ allModules: res.data.role?.modules || [] }));
            this.router.navigateByUrl(res.data?.userType === 'company' ? '/employer/dashboard' : '/');
            this.layoutService.showActionNotification(MessageType.success, 'Login Successful', 'Welcome to Kerala Local Jobs!');
          } else {
            this.router.navigate(['/auth/change-password'], { queryParams: { token: res.data.accessToken, type: 'first-login' } });
          }
        } else {
          this.layoutService.showActionNotification(MessageType.danger, 'Login Failed', res?.response?.message || 'Unable to sign in.');
        }
      },
      error => {
        this.loading = false;
        this.cdr.detectChanges();
        console.log(error);
        if (error.status === 404) {
          this.layoutService.showActionNotification(MessageType.danger, 'Login Failed', 'User does not exist');
        } else if (error.status === 401) {
          this.layoutService.showActionNotification(MessageType.danger, 'Login Failed', 'Incorrect username or password');
        } else if (error.status === 403) {
          this.layoutService.showActionNotification(MessageType.warning, 'Account Suspended', 'Your account has been suspended. Contact administrator.');
        } else if (error.status === 406) {
          this.layoutService.showActionNotification(MessageType.warning, 'Partner Account', 'Partner account has been suspended. Contact support.');
        } else if (error.status === 405) {
          this.layoutService.showActionNotification(MessageType.warning, 'Onboarding Incomplete', 'Partner onboarding incomplete. Contact support.');
        } else {
          this.layoutService.showActionNotification(MessageType.danger, 'Login Error', 'Something went wrong, please try again later.');
        }
      }
    ));
  }

  isControlHasError(controlName: string, validationType: string = undefined): boolean {
    const control = this.loginForm.controls[controlName];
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

