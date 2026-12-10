// Angular
import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
// Partials for CRUD
import { DropzoneUploadComponent } from '../../../../views/partials/crud/dropzone-upload/dropzone-upload.component';

@Injectable({
	providedIn: 'root'
})
export class UploadPopupService {

	constructor(private dialog: MatDialog) {}

	// Show upload popup
	uploadPopup(imageUrl: string = '') {
		return this.dialog.open(DropzoneUploadComponent, {
			data: { imageUrl },
			width: '440px'
		});
	}
}
