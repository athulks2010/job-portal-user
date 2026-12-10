// Angular
import { Injectable } from '@angular/core';
import { ComponentType } from '@angular/cdk/portal';
import { BehaviorSubject } from 'rxjs';
// Material
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
// Toast
import { ToastrService } from 'ngx-toastr';
// Partials for CRUD
import {
	ConfirmationEntityComponent
} from '../../../../views/partials/crud/';

export enum MessageType {
	success,
	danger,
	info,
	warning
}

export interface FormPopupOptions {
	width?: string;
	maxWidth?: string;
	disableClose?: boolean;
	panelClass?: string | string[];
}

@Injectable({
	providedIn: 'root'
})
export class LayoutUtilsService {

	onAlertChanged$: BehaviorSubject<any>;

	constructor(private dialog: MatDialog,
				private toastr: ToastrService) {
		this.onAlertChanged$ = new BehaviorSubject(null);
	}

	// Show alert box
	showAlert(
		_type: MessageType = MessageType.danger,
		_message: string = '',
		_duration: number = 5000,
		_showCloseButton: boolean = false
	) {
		const notice = {
			type: _type,
			message: _message,
			duration: _duration,
			showCloseButton: _showCloseButton,
		};
		this.onAlertChanged$.next(notice);

		if (_message && _message.trim().length > 0) {
			const title = _type === MessageType.success ? 'Success' :
			              _type === MessageType.danger ? 'Error' :
			              _type === MessageType.warning ? 'Warning' : 'Information';
			this.showActionNotification(_type, title, _message, _duration);
		}
	}

	// Show notification box
	showActionNotification(
		_type: MessageType,
		_title: string,
		_message: string,
		_duration: number = 3000
	) {
		switch (_type) {
			case 0:
				this.toastr.success(_message, _title, {
					timeOut: _duration,
				});
				break;
			case 1:
				this.toastr.error(_message, _title, {
					timeOut: _duration,
				});
				break;
			case 2:
				this.toastr.info(_message, _title, {
					timeOut: _duration,
				});
				break;
			case 3:
				this.toastr.warning(_message, _title, {
					timeOut: _duration,
				});
				break;
			default:
				this.toastr.success(_message, _title, {
					timeOut: _duration,
				});
				break;
		}
	}

	confirmationPopup(
		type: string = 'info',
		title: string = '',
		description: string = '',
		confirmButton: string = 'Confirm',
		cancelButton: string = 'Cancel',
		reason?: { label?: string; placeholder?: string; required?: boolean; maxLength?: number }
	) {
		return this.dialog.open(ConfirmationEntityComponent, {
			data: { type, title, description, confirmButton, cancelButton, reason },
			width: '440px',
			position: {
				top: '48px'
			},
			panelClass: ['app-popup-dialog', 'confirmation-dialog-top-center'],
			autoFocus: false
		});
	}

	/**
	 * Shared form popup opener — reuse for every add/edit dialog.
	 * Pass any dialog component + data; styling is unified via app-popup-dialog.
	 */
	formPopup<T, D = any>(
		component: ComponentType<T>,
		data: D = {} as D,
		options: FormPopupOptions = {}
	): MatDialogRef<T> {
		const panelClass = [
			'app-popup-dialog',
			'form-dialog-top-center',
			...(Array.isArray(options.panelClass)
				? options.panelClass
				: options.panelClass
					? [options.panelClass]
					: [])
		];

		const config: MatDialogConfig<D> = {
			data,
			width: options.width || '560px',
			maxWidth: options.maxWidth || '95vw',
			disableClose: options.disableClose ?? false,
			position: {
				top: '48px'
			},
			panelClass,
			autoFocus: false
		};

		return this.dialog.open(component, config);
	}

	confirmSuspend(entityLabel: string = 'user', askReason: boolean = true) {
		return this.confirmationPopup(
			'suspend',
			'Suspend ' + this.toTitle(entityLabel),
			`Are you sure you want to suspend this ${entityLabel}?`,
			'Suspend',
			'Cancel',
			askReason
				? { label: 'Reason for suspension (optional)', placeholder: 'Enter a reason...', required: false, maxLength: 500 }
				: undefined
		);
	}

	confirmReinstate(entityLabel: string = 'user') {
		return this.confirmationPopup(
			'reinstate',
			'Reinstate ' + this.toTitle(entityLabel),
			`Are you sure you want to reinstate this ${entityLabel}?`,
			'Reinstate'
		);
	}

	confirmDelete(entityLabel: string = 'user', askReason: boolean = true) {
		return this.confirmationPopup(
			'delete',
			'Delete ' + this.toTitle(entityLabel),
			`Are you sure you want to delete this ${entityLabel}? This action cannot be undone.`,
			'Delete',
			'Cancel',
			askReason
				? { label: 'Reason for deletion (optional)', placeholder: 'Enter a reason...', required: false, maxLength: 500 }
				: undefined
		);
	}

	private toTitle(label: string): string {
		if (!label) return 'Item';
		return label.charAt(0).toUpperCase() + label.slice(1);
	}
}