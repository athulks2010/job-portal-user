// Angular
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-confirmation-entity',
  templateUrl: './confirmation-entity.component.html',
  styleUrls: ['./confirmation-entity.component.scss']
})
export class ConfirmationEntityComponent implements OnInit {
	// Public properties
	viewLoading: boolean = false;
	reason: string = '';
	touched: boolean = false;

	constructor(
		public dialogRef: MatDialogRef<ConfirmationEntityComponent>,
		@Inject(MAT_DIALOG_DATA) public data: any
	) {}

	ngOnInit() {
    console.log(this.data);
	}

	onCancel(): void {
		this.dialogRef.close();
	}

	get reasonInvalid(): boolean {
		return !!this.data?.reason?.required && !this.reason.trim();
	}

	onConfirm(): void {
		this.touched = true;
		if (this.reasonInvalid) {
			return;
		}

		this.viewLoading = true;
		setTimeout(() => {
			// With a reason field: { confirmed, reason }. Without: plain true (unchanged behaviour).
			if (this.data?.reason) {
				this.dialogRef.close({ confirmed: true, reason: this.reason.trim() });
			} else {
				this.dialogRef.close(true);
			}
		}, 500);
	}

	getIcon(type) {
		switch (type) {
			case "delete":
				return 'la-trash';
			case "suspend":
				return 'la-ban';
			case "reinstate":
				return 'la-check';
			case "info":
				return 'la-info';
			case "warning":
				return 'la-exclamation';
			default:
				return 'la-trash';
		}
	}
}