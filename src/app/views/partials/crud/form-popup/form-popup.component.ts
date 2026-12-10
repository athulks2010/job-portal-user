import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Shared shell for add/edit MatDialogs.
 * Use with LayoutUtilsService.formPopup(...) for consistent popup design.
 */
@Component({
  selector: 'app-form-popup',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './form-popup.component.html',
  styleUrls: ['./form-popup.component.scss']
})
export class FormPopupComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() submitLabel = 'Save';
  @Input() cancelLabel = 'Cancel';
  @Input() submitIcon = 'la-check';
  @Input() submitDisabled = false;
  @Input() saving = false;

  @Output() cancelled = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<void>();

  onCancel(): void {
    this.cancelled.emit();
  }

  onSubmit(): void {
    if (this.submitDisabled || this.saving) {
      return;
    }
    this.submitted.emit();
  }
}
