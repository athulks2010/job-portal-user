import { Injectable } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import {
  LoginDialogComponent,
  LoginDialogData
} from '../../../views/partials/auth/login-dialog/login-dialog.component';

@Injectable({
  providedIn: 'root'
})
export class AuthDialogService {
  constructor(private dialog: MatDialog) {}

  open(
    mode: 'login' | 'register' = 'login',
    role: 'job-seeker' | 'employer' = 'job-seeker'
  ): MatDialogRef<LoginDialogComponent, boolean> {
    return this.dialog.open<LoginDialogComponent, LoginDialogData, boolean>(LoginDialogComponent, {
      width: '480px',
      maxWidth: '95vw',
      autoFocus: false,
      panelClass: 'portal-auth-dialog',
      data: { mode, role }
    });
  }
}
