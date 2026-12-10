// Angular
import { ElementRef, Injectable } from '@angular/core';
import { animate, AnimationBuilder, style } from '@angular/animations';

@Injectable()
export class SplashScreenService {
	// Private properties
	private el: ElementRef;
	private stopped: boolean = false;
	private startTime: number = Date.now();
	
	/**
	 * Default loading presentation duration in milliseconds.
	 * Configured to 1500ms (1.5s) so users can clearly view the professional brand animation.
	 */
	private minDisplayDuration: number = 1500;
	private customDisplayDuration?: number;

	/**
	 * Service constructor
	 *
	 * @param animationBuilder: AnimationBuilder
	 */
	constructor(private animationBuilder: AnimationBuilder) {
	}

	/**
	 * Init splash screen element
	 *
	 * @param element: ElementRef
	 */
	init(element: ElementRef) {
		this.el = element;
		this.startTime = Date.now();
		this.stopped = false;
	}

	/**
	 * Set custom loading time in milliseconds
	 * @param durationMs Duration in ms (e.g. 1500)
	 */
	setLoadingTime(durationMs: number) {
		this.customDisplayDuration = durationMs;
	}

	/**
	 * Get the currently configured loading time
	 */
	getLoadingTime(): number {
		return typeof this.customDisplayDuration === 'number'
			? this.customDisplayDuration
			: this.minDisplayDuration;
	}

	/**
	 * Hide splash screen with silky fade out after the configured loading time
	 *
	 * @param overrideDuration Optional duration override in ms
	 */
	hide(overrideDuration?: number) {
		if (this.stopped || !this.el) {
			return;
		}

		const targetDuration = typeof overrideDuration === 'number'
			? overrideDuration
			: this.getLoadingTime();

		const elapsed = Date.now() - (this.startTime || 0);
		const remainingDelay = Math.max(0, targetDuration - elapsed);

		setTimeout(() => {
			if (this.stopped || !this.el) {
				return;
			}

			const player = this.animationBuilder.build([
				style({ opacity: '1', transform: 'scale(1)' }),
				animate('500ms cubic-bezier(0.4, 0.0, 0.2, 1)', style({ opacity: '0', transform: 'scale(1.02)' }))
			]).create(this.el.nativeElement);

			player.onDone(() => {
				if (this.el && this.el.nativeElement) {
					if (typeof this.el.nativeElement.remove === 'function') {
						this.el.nativeElement.remove();
					} else {
						this.el.nativeElement.style.display = 'none';
					}
				}
				this.stopped = true;
			});

			player.play();
		}, remainingDelay);
	}
}
