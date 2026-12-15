import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

export interface LoginDialogData {
  mode?: 'login' | 'register';
}

@Component({
  selector: 'app-login-dialog',
  templateUrl: './login-dialog.component.html',
  styleUrls: ['./login-dialog.component.scss']
})
export class LoginDialogComponent implements OnInit {
  mode: 'login' | 'register' = 'login';

  constructor(
    public dialogRef: MatDialogRef<LoginDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LoginDialogData | null,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.mode = this.data?.mode === 'register' ? 'register' : 'login';
  }

  switchMode(mode: 'login' | 'register'): void {
    this.mode = mode;
  }

  onLoginSuccess(): void {
    this.dialogRef.close(true);
  }

  onRegistered(): void {
    this.mode = 'login';
  }

  goToEmployerRegister(): void {
    this.dialogRef.close(false);
    this.router.navigate(['/auth/register']);
  }

  close(): void {
    this.dialogRef.close(false);
  }
}
