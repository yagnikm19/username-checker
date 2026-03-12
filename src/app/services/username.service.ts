import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, delay, map } from 'rxjs/operators';

export interface UsernameCheckResult {
  available: boolean;
  message: string;
}

export interface SaveUsernameResult {
  success: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class UsernameService {
  private savedNames: string[] = [];

  constructor(private http: HttpClient) {
    this.http
      .get<string[]>('/api/username/saved')
      .pipe(catchError(() => of([])))
      .subscribe((list) => {
        this.savedNames = list.map((n) => n.toLowerCase());
      });
  }

  checkAvailability(username: string): Observable<UsernameCheckResult> {
    const normalized = username.toLowerCase();
    const url = `/api/username/check?username=${encodeURIComponent(username)}`;

    return this.http
      .get<{ available: boolean; message?: string }>(url)
      .pipe(
        map((res) => ({
          available: res.available,
          message:
            res.message ??
            (res.available
              ? `Username "${username}" is available`
              : `Username "${username}" is already taken`),
        })),
        catchError(() => {
          const alreadySaved = this.savedNames.includes(normalized);
          const avail = !alreadySaved;
          const msg = alreadySaved
            ? `Username "${username}" has already been saved by you`
            : `Username "${username}" is available`;
          return of({ available: avail, message: msg }).pipe(delay(1000));
        })
      );
  }

  saveUsername(username: string): Observable<SaveUsernameResult> {
    const normalized = username.toLowerCase();

    if (!this.savedNames.includes(normalized)) {
      this.savedNames.push(normalized);
    }

    return this.http
      .post<{ success?: boolean; message?: string }>('/api/username/saved', { username: normalized })
      .pipe(
        map((res) => ({
          success: res.success ?? true,
          message: res.message ?? `Username "${username}" saved successfully`,
        })),
        catchError(() => {
          const msg = `Failed to save username "${username}" due to network error`;
          return of({ success: false, message: msg }).pipe(delay(1000));
        })
      );
  }

  isUsernameSaved(username: string): boolean {
    return this.savedNames.includes(username.toLowerCase());
  }
}