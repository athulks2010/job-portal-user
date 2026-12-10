import { TestBed } from '@angular/core/testing';
import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { of } from 'rxjs';

// Mock component for testing
@Component({
  template: '<div>Test</div>'
})
class TestComponent { }

describe('AppModule', () => {
  beforeEach(async () => {
    const mockRouter = {
      events: of(),
      url: '/test',
      navigate: jasmine.createSpy('navigate')
    };

    await TestBed.configureTestingModule({
      imports: [AppModule],
      declarations: [TestComponent],
      providers: [
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();
  });

  it('should create the module', () => {
    expect(TestBed.inject(AppModule)).toBeTruthy();
  });

  it('should bootstrap AppComponent', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should compile without errors', () => {
    expect(() => {
      const fixture = TestBed.createComponent(TestComponent);
      fixture.detectChanges();
    }).not.toThrow();
  });
});