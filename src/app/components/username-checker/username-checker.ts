import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subject, Observable, of } from 'rxjs';
import { switchMap, takeUntil } from 'rxjs/operators';
import { UsernameService, UsernameCheckResult } from '../../services/username.service';

type UIState = 'idle' | 'checking' | 'available' | 'taken';

@Component({
  selector: 'app-username-checker',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './username-checker.html',
  styleUrl: './username-checker.scss',
})
export class UsernameChecker implements OnInit, OnDestroy {
  form: FormGroup;
  uiState: UIState = 'idle';
  checkResult: UsernameCheckResult | null = null;
  globalValidationError: string = '';
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private usernameService: UsernameService,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      username: [
        '',
        [Validators.required, Validators.minLength(3)],
        [this.duplicateSavedUsernameValidator.bind(this)],
      ],
    });
  }

  duplicateSavedUsernameValidator(control: AbstractControl): Observable<ValidationErrors | null> {
    if (!control.value) {
      return of(null);
    }
    const username = control.value;
    return of(this.usernameService.isUsernameSaved(username) ? { usernameSaved: true } : null);
  }

  ngOnInit(): void {
    this.form
      .get('username')!
      .valueChanges.pipe(
        switchMap((username) => {
          this.globalValidationError = '';
          if (!username || username.length < 3) {
            this.uiState = 'idle';
            this.checkResult = null;
            this.cdr.markForCheck();
            return [];
          }
          this.uiState = 'checking';
          this.cdr.markForCheck();
          return this.usernameService.checkAvailability(username);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe({
        next: (result: UsernameCheckResult) => {
          this.checkResult = result;
          this.uiState = result.available ? 'available' : 'taken';
          this.cdr.markForCheck();
        },
        error: (err: any) => {
          this.globalValidationError = err?.message || 'Unable to check username';
          this.uiState = 'idle';
          this.cdr.markForCheck();
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSave(): void {
    if (this.form.valid && this.uiState === 'available') {
      const username = this.form.get('username')!.value;

      if (this.usernameService.isUsernameSaved(username)) {
        this.globalValidationError = `Username "${username}" has already been saved. Please choose a different username.`;
        return;
      }

      const payload = {
        username: username,
        timestamp: new Date().toISOString(),
      };

      this.usernameService.saveUsername(username).subscribe({
        next: res => {
          if (res.success) {
            console.log(res.message);
            this.form.reset();
            this.uiState = 'idle';
          } else {
            this.globalValidationError = res.message;
          }
        },
        error: err => {
          this.globalValidationError = err?.message || 'Unexpected error saving username';
        }
      });
    }
  }
}
