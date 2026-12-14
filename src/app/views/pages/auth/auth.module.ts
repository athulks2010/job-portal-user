// Angular
import { ModuleWithProviders, NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
// NGRX
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
// Partials
import { PartialsModule } from '../../partials/partials.module';
// Auth
import { AuthEffects, AuthGuard, authReducer, AuthService } from '../../../core/auth';

import { AuthComponent } from './auth.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { ForgotPasswordComponent } from './forgot-password/forgot-password.component';
import { ResetPasswordComponent } from './reset-password/reset-password.component';
import { LockScreenComponent } from './lock-screen/lock-screen.component';
import { EmployerLoginComponent } from './employer-login/employer-login.component';
import { EmployerRegisterComponent } from './employer-register/employer-register.component';

const routes: Routes = [
	{
		path: '',
		component: AuthComponent,
		children: [
			// {
			// 	path: '',
			// 	redirectTo: 'login',
			// 	pathMatch: 'full'
			// },
			// {
			// 	path: 'login',
			// 	component: LoginComponent,
			// 	data: { returnUrl: window.location.pathname }
			// },
			// {
			// 	path: 'register',
			// 	component: RegisterComponent,
			// 	data: { returnUrl: window.location.pathname }
			// },
			{
				path: 'employer/login',
				component: EmployerLoginComponent,
				data: { returnUrl: window.location.pathname }
			},
			{
				path: 'employer/register',
				component: EmployerRegisterComponent,
				data: { returnUrl: window.location.pathname }
			},
			{
				path: 'lock',
				component: LockScreenComponent,
				data: { returnUrl: window.location.pathname }
			},
			{
				path: 'forgot-password',
				component: ForgotPasswordComponent,
			},
			{
				path: 'reset-password',
				component: ResetPasswordComponent
			},
			{
				path: 'change-password',
				component: ResetPasswordComponent
			},
		]
	}
];

@NgModule({
	declarations: [AuthComponent, LoginComponent, RegisterComponent, EmployerLoginComponent, EmployerRegisterComponent, ForgotPasswordComponent, ResetPasswordComponent, LockScreenComponent],
	imports: [
		CommonModule,
		FormsModule,
		ReactiveFormsModule,
		RouterModule.forChild(routes),
		StoreModule.forFeature('auth', authReducer),
		EffectsModule.forFeature([AuthEffects]),
		PartialsModule
	],
	providers: [
	],
	schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AuthModule {
	static forRoot(): ModuleWithProviders<AuthModule> {
		return {
			ngModule: AuthModule,
			providers: [
				AuthService,
				AuthGuard
			]
		};
	}
}
