import { TestBed } from '@angular/core/testing';
import { ElementRef } from '@angular/core';
import { AnimationBuilder, AnimationPlayer } from '@angular/animations';
import { SplashScreenService } from './splash-screen.service';

describe('SplashScreenService', () => {
  let service: SplashScreenService;
  let mockAnimationBuilder: jasmine.SpyObj<AnimationBuilder>;
  let mockAnimationPlayer: jasmine.SpyObj<AnimationPlayer>;
  let mockElementRef: ElementRef;
  let mockElement: any;

  beforeEach(() => {
    mockElement = {
      remove: jasmine.createSpy('remove'),
      style: { display: '' }
    };

    mockElementRef = {
      nativeElement: mockElement
    };

    mockAnimationPlayer = jasmine.createSpyObj('AnimationPlayer', ['play', 'onDone']);
    mockAnimationPlayer.onDone.and.callFake((callback: () => void) => {
      // Simulate animation completion
      setTimeout(callback, 0);
    });

    mockAnimationBuilder = jasmine.createSpyObj('AnimationBuilder', ['build']);
    const mockAnimationFactory = jasmine.createSpyObj('AnimationFactory', ['create']);
    mockAnimationFactory.create.and.returnValue(mockAnimationPlayer);
    mockAnimationBuilder.build.and.returnValue(mockAnimationFactory);

    TestBed.configureTestingModule({
      providers: [
        SplashScreenService,
        { provide: AnimationBuilder, useValue: mockAnimationBuilder }
      ]
    });
    
    service = TestBed.inject(SplashScreenService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should initialize with element reference', () => {
    service.init(mockElementRef);
    expect(service['el']).toBe(mockElementRef);
  });

  it('should hide splash screen with animation', fakeAsync(() => {
    service.init(mockElementRef);
    
    service.hide();
    
    expect(mockAnimationBuilder.build).toHaveBeenCalled();
    expect(mockAnimationPlayer.onDone).toHaveBeenCalled();
    
    tick(300); // Wait for setTimeout
    expect(mockAnimationPlayer.play).toHaveBeenCalled();
    
    tick(1); // Wait for onDone callback
    expect(mockElement.remove).toHaveBeenCalled();
    expect(service['stopped']).toBe(true);
  }));

  it('should set display none if remove function is not available', fakeAsync(() => {
    mockElement.remove = undefined;
    service.init(mockElementRef);
    
    service.hide();
    
    tick(300); // Wait for setTimeout
    tick(1); // Wait for onDone callback
    
    expect(mockElement.style.display).toBe('none');
    expect(service['stopped']).toBe(true);
  }));

  it('should not hide if already stopped', () => {
    service.init(mockElementRef);
    service['stopped'] = true;
    
    service.hide();
    
    expect(mockAnimationBuilder.build).not.toHaveBeenCalled();
  });

  it('should not hide again after first hide', fakeAsync(() => {
    service.init(mockElementRef);
    
    // First hide
    service.hide();
    tick(300);
    tick(1);
    
    // Reset spy
    mockAnimationBuilder.build.calls.reset();
    
    // Second hide attempt
    service.hide();
    
    expect(mockAnimationBuilder.build).not.toHaveBeenCalled();
  }));
});

// Import fakeAsync and tick for testing async operations
import { fakeAsync, tick } from '@angular/core/testing';