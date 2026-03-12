import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
} from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';

@Injectable()
export class MockApiInterceptor implements HttpInterceptor {
  private takenNames = ['admin', 'user123', 'john_doe', 'jane_smith', 'test'];
  private savedNames: string[] = [];

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    if (request.url.includes('/api/username/check')) {
      const usernameParam = request.params?.get('username');
      if (!usernameParam) {
        return next.handle(request);
      }
      const username = usernameParam.toLowerCase();
      const alreadySaved = this.savedNames.includes(username);
      const isTaken = this.takenNames.includes(username);
      const available = !alreadySaved && !isTaken;
      const message = alreadySaved
        ? `Username "${username}" has already been saved by you`
        : isTaken
        ? `Username "${username}" is already taken`
        : `Username "${username}" is available`;

      return of(
        new HttpResponse({
          status: 200,
          body: { available, message },
        })
      ).pipe(delay(1000));
    }

    if (request.method === 'GET' && request.url.includes('/api/username/saved')) {
      return of(
        new HttpResponse({
          status: 200,
          body: this.savedNames,
        })
      ).pipe(delay(500));
    }

    if (request.method === 'POST' && request.url.includes('/api/username/saved')) {
      const username = request.body?.username?.toLowerCase();
      if (username && !this.savedNames.includes(username)) {
        this.savedNames.push(username);
      }
      return of(
        new HttpResponse({
          status: 200,
          body: { success: true },
        })
      ).pipe(delay(500));
    }

    return next.handle(request);
  }
}
