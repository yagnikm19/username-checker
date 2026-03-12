import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UsernameChecker } from './username-checker';

describe('UsernameChecker', () => {
  let component: UsernameChecker;
  let fixture: ComponentFixture<UsernameChecker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsernameChecker]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UsernameChecker);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
