import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { firstValueFrom } from 'rxjs';

import { UsernameService } from './username.service';

describe('UsernameService', () => {
  let service: UsernameService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UsernameService],
    });
    service = TestBed.inject(UsernameService);
    httpMock = TestBed.inject(HttpTestingController);

    httpMock.expectOne('/api/username/saved').flush([]);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('calls backend for availability and respects response', async () => {
    const promise = firstValueFrom(service.checkAvailability('foo'));
    const req = httpMock.expectOne('/api/username/check?username=foo');
    expect(req.request.method).toBe('GET');
    req.flush({ available: true });
    const res = await promise;
    expect(res.available).toBe(true);
  });

  it('falls back when request errors', async () => {
    const promise = firstValueFrom(service.checkAvailability('admin'));
    const req = httpMock.expectOne('/api/username/check?username=admin');
    req.error(new ProgressEvent('error'));
    const res = await promise;
    expect(res.available).toBe(false);
    expect(res.message).toContain('already taken');
  });
});
