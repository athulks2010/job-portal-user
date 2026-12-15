import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { JobseekerResume, ResumeService } from '../../../../core/resume/resume.service';
import { messageOf } from '../profile-message';

@Component({
  selector: 'app-profile-resumes',
  templateUrl: './profile-resumes.component.html',
  styleUrl: '../candidate-profile.component.scss',
})
export class ProfileResumesComponent implements OnInit {
  loading = false;
  saving = false;
  uploadingFile = false;
  deletingId = '';
  defaultingId = '';
  error = '';
  formError = '';
  title = '';
  selectedFileName = '';
  fileUploadId = '';
  resumes: JobseekerResume[] = [];

  constructor(
    private resumeService: ResumeService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadResumes();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    this.formError = '';
    this.fileUploadId = '';
    this.selectedFileName = '';
    if (!file) {
      return;
    }
    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      input.value = '';
      this.formError = 'Upload a PDF, DOC, or DOCX file.';
      return;
    }

    this.uploadingFile = true;
    this.selectedFileName = file.name;
    this.resumeService.uploadResumeFile(file).subscribe({
      next: (fileUploadId) => {
        this.uploadingFile = false;
        this.fileUploadId = fileUploadId;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.uploadingFile = false;
        this.fileUploadId = '';
        this.selectedFileName = '';
        input.value = '';
        this.formError = messageOf(err, 'Could not upload resume file');
        this.cdr.markForCheck();
      },
    });
  }

  addResume(): void {
    const title = this.title.trim();
    if (!title) {
      this.formError = 'Enter a job title for this resume.';
      return;
    }
    if (this.uploadingFile) {
      this.formError = 'Wait until the file finishes uploading.';
      return;
    }
    if (!this.fileUploadId) {
      this.formError = 'Choose a resume file to upload.';
      return;
    }
    if (this.resumes.length >= 5) {
      this.formError = 'You can keep up to 5 resumes. Delete one before adding another.';
      return;
    }

    this.saving = true;
    this.formError = '';
    this.resumeService.createResume(title, this.fileUploadId).subscribe({
      next: () => {
        this.saving = false;
        this.title = '';
        this.fileUploadId = '';
        this.selectedFileName = '';
        const input = document.getElementById('resumeFile') as HTMLInputElement | null;
        if (input) {
          input.value = '';
        }
        this.loadResumes();
      },
      error: (err) => {
        this.saving = false;
        this.formError = messageOf(err, 'Could not add resume');
        this.cdr.markForCheck();
      },
    });
  }

  setDefaultResume(resume: JobseekerResume): void {
    if (!resume.id || resume.isDefault || this.defaultingId) {
      return;
    }
    this.defaultingId = resume.id;
    this.error = '';
    this.resumeService.setDefaultResume(resume.id).subscribe({
      next: () => {
        this.defaultingId = '';
        this.resumes = this.resumes.map((item) => ({
          ...item,
          isDefault: item.id === resume.id,
        }));
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.defaultingId = '';
        this.error = messageOf(err, 'Could not update the default resume');
        this.cdr.markForCheck();
      },
    });
  }

  deleteResume(resume: JobseekerResume): void {
    if (!resume.id || this.deletingId) {
      return;
    }
    if (!window.confirm(`Delete "${resume.title}"?`)) {
      return;
    }
    this.deletingId = resume.id;
    this.error = '';
    this.resumeService.deleteResume(resume.id).subscribe({
      next: () => {
        this.deletingId = '';
        this.loadResumes();
      },
      error: (err) => {
        this.deletingId = '';
        this.error = messageOf(err, 'Could not delete resume');
        this.cdr.markForCheck();
      },
    });
  }

  fileSizeLabel(bytes: number): string {
    if (!bytes) {
      return '';
    }
    if (bytes < 1024) {
      return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
      return `${Math.round(bytes / 1024)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  private loadResumes(): void {
    this.loading = true;
    this.error = '';
    this.resumeService.listMine().subscribe({
      next: (items) => {
        this.resumes = items;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        this.resumes = [];
        this.loading = false;
        this.error = messageOf(err, 'Could not load resumes');
        this.cdr.markForCheck();
      },
    });
  }
}
