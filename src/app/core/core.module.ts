// Anglar
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
// Layout Directives
// Services
import {
	FirstLetterPipe,
	GetObjectPipe,
	JoinPipe,
	SafePipe,
	TimeElapsedPipe,
  	CustomFilterPipe,

} from './_base/layout';

@NgModule({
	imports: [CommonModule],
	declarations: [
		// pipes
		TimeElapsedPipe,
		JoinPipe,
		GetObjectPipe,
		SafePipe,
		FirstLetterPipe,
    CustomFilterPipe,
	],
	exports: [
		// pipes
		TimeElapsedPipe,
		JoinPipe,
		GetObjectPipe,
		SafePipe,
		FirstLetterPipe,
    CustomFilterPipe,
	],
	providers: []
})
export class CoreModule {
}
