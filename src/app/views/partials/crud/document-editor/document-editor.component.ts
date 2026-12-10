import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';
import { Subscription } from 'rxjs';
import { LayoutUtilsService, MessageType } from 'src/app/core/_base/crud';
import { Documents, DocumentService } from 'src/app/core/document';
import { Remark, RemarkService } from 'src/app/core/remark';
import { UploadFile } from 'src/app/core/upload/_models/uploadFile.model';
import { UploadService } from 'src/app/core/upload/_services/upload.service';

@Component({
  selector: 'app-document-editor',
  templateUrl: './document-editor.component.html',
  styleUrl: './document-editor.component.scss'
})
export class DocumentEditorComponent {
  documentForm: FormGroup;
    loading: boolean = false;
    isUpdated: boolean = false;

    document: Documents = new Documents();
    attachments: UploadFile[] = [];
    formData: FormData;
    uploadLoading: boolean = false;
    public Editor = ClassicEditor;
    public config: any = {
      collaboration: {
        channelId: 'foobar-baz'
      },
      toolbar: {
        items: [
          'exportPDF', 'exportWord', '|',
          'findAndReplace', 'selectAll', '|',
          'heading', '|',
          'bold', 'italic', 'strikethrough', 'underline', 'code', 'subscript', 'superscript', 'removeFormat', '|',
          'bulletedList', 'numberedList', 'todoList', '|',
          'outdent', 'indent', '|',
          'undo', 'redo', '|',
          'fontSize', 'fontFamily', 'fontColor', 'fontBackgroundColor', 'highlight', '|',
          'alignment', '|',
          'blockQuote', 'insertTable', 'codeBlock', 'htmlEmbed', '|',
          'specialCharacters', 'horizontalLine', 'pageBreak', '|',
          'textPartLanguage', '|',
          'sourceEditing'
        ],
        shouldNotGroupWhenFull: true
      },
    };
  
    minDate: NgbDateStruct;
    private subscriptions: Subscription[] = [];
  
    constructor(public dialogRef: MatDialogRef<DocumentEditorComponent>,
      @Inject(MAT_DIALOG_DATA) public data: any,
      private formBuilder: FormBuilder,
      private cdr: ChangeDetectorRef,
      private uploadservice: UploadService,
      private service: DocumentService,
      private fileervice: RemarkService,
      private layoutService: LayoutUtilsService) { }
  
    ngOnInit(): void {
      this.document = JSON.parse(JSON.stringify(this.data.document));
      this.initForm();
      this.cdr.detectChanges();
    }
  
    ngOnDestroy() {
      this.layoutService.showAlert();
      this.subscriptions.forEach(el => el.unsubscribe());
    }
  
    public onReady(editor) {
      editor.ui.getEditableElement().parentElement.insertBefore(
        editor.ui.view.toolbar.element,
        editor.ui.getEditableElement()
      );
    }
  
    initForm() {
      this.documentForm = this.formBuilder.group({
        documentName: [this.document.documentName, Validators.compose([
          Validators.required
        ])
        ],
        documentNumber: [this.document.documentNumber, Validators.compose([
          Validators.required
        ])
        ],
         description: [this.document.description, Validators.compose([])
        ],
        expiry: [this.convertDate(this.document.expiry, 'api'), Validators.compose([])
        ],
      });
    }

    convertDate(date: any, type: string = 'ngDate'): any {
      if (date) {
        if (type === "ngDate") {
          return {
            year: +moment(date).format('YYYY'),
            month: +moment(date).format('M'),
            day: +moment(date).format('D')
          };
        } else if (type === "api") {
          // Convert {year, month, day} → YYYY-MM-DD
          return `${date.year}-${("0" + date.month).slice(-2)}-${("0" + date.day).slice(-2)}`;
        }
      } else {
        return '';
      }
    }
  
    onSubmit() {
      const controls = this.documentForm.controls;
      /** check form */
      if (this.documentForm.invalid) {
        Object.keys(controls).forEach(controlName =>
          controls[controlName].markAsTouched()
        );
        return;
      }
      this.loading = true;
      this.isUpdated = false;
      this.cdr.detectChanges();
      this.attachments
  
      const data = {
        documentName:controls.documentName.value,
        documentNumber:controls.documentNumber.value,
        description:controls.description.value,
        expiry:this.convertDate(controls.expiry.value, 'api'),
        dataId: this.document.dataId ?? undefined,
        attachments: this.attachments.map((doc: any) => doc._id),
      }
      console.log("document Payload", data);
      const createSubscriptions = this.service.createDocument(data).subscribe(
        (res: any) => {
          console.log(res);
          if (res.response.code === 201) {
            this.dialogRef.close(true);
            this.layoutService.showActionNotification(MessageType.success, 'Document Created!', 'Document has been created successfully.');
          } else {
            this.layoutService.showAlert(MessageType.danger, 'Something went wrong, please try again later.');
          }
          this.loading = false;
        },
        error => {
          this.loading = false;
          if (error.status === 409) {
            this.layoutService.showAlert(MessageType.danger, 'Duplicate Document Found! Similar entry already exist in server. Please update and try again.');
          } else {
            this.layoutService.showAlert(MessageType.danger, 'Something went wrong, please try again later.');
          }
        }
      );
      this.subscriptions.push(createSubscriptions);
    }
  
    closeDialog() {
      this.dialogRef.close();
    }
  
    isControlHasError(controlName: string, validationType: string = undefined): boolean {
      const control = this.documentForm.controls[controlName];
      if (!control) {
        return false;
      }
      if (validationType) {
        const result = control.hasError(validationType) && (control.dirty || control.touched);
        return result;
      }
      if (control.errors && (control.dirty || control.touched)) {
        return true;
      }
      return false;
    }
  
    handleUploadEventDoc(event, doc: UploadFile = new UploadFile()) {
      console.log('calling deoc upload', doc);
      this.layoutService.showAlert();
      this.formData = new FormData();
      if (event.target.files && event.target.files[0]) {
        //if (event.target.files[0].size > 20971520) {
        if (event.target.files[0].size > 10485760) {
          this.layoutService.showActionNotification(MessageType.warning, "File size too large!", "Maximum uploadable file size is 10MB. Please upload a smaller image and try again.");
          return;
        }
        if (this.isValidFileType(event.target.files[0])) {
          this.formData.append('folderName', 'document');
          this.formData.append('file', event.target.files[0]);
          if (doc._id) {
            doc.isUploading = true;
          } else {
            this.uploadLoading = true;
          }
          console.log(this.formData);
          
          this.cdr.detectChanges();
          this.subscriptions.push(this.uploadservice.uploadFile(this.formData).subscribe(
            (res) => {
              if (res.response.code === 201) {
              console.log(res.data); 
              var _data = res.data;
              console.log(_data);
              if (doc._id) {
                doc.isUploading = false;
                this.replaceDocument(doc, _data);
              } else {
                this.uploadLoading = false;
                this.attachments.push(_data);
              }
              this.cdr.detectChanges();
            }
            },
            error => {
              this.layoutService.showActionNotification(MessageType.danger, "Server Error!", "Something went wrong, please try again later.");
            }));
        } else {
          this.layoutService.showActionNotification(MessageType.warning, "Unsupported File!", "Selected file format not supported. Please upload a jpg or png image.");
        }
      }
    }
  
    private isValidFileType(file: File): boolean {
      const allowedTypes = ['image/png', 'image/jpeg', 'image/gif', 'application/pdf', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];
      return allowedTypes.includes(file.type);
    }
  
    removeSelected(event) {
      event.target.value = '';
      this.cdr.detectChanges();
    }
  
    replaceDocument(oldDoc: UploadFile, newDoc: UploadFile) {
      let newDocArray = [];
      this.attachments.forEach(doc => {
        if (oldDoc._id === doc._id) {
          newDocArray.push(newDoc);
        } else {
          newDocArray.push(doc);
        }
      });
      this.attachments = newDocArray;
      this.cdr.detectChanges();
    }
  
    removeDocument(doc: UploadFile) {
      let newDocArray = [];
      this.attachments.forEach(item => {
        if (doc._id !== item._id) {
          newDocArray.push(item);
        }
      });
      this.attachments = newDocArray;
      this.cdr.detectChanges();
    }
  
    getIdArray(array) {
      let newArray = [];
      array.forEach(item => {
        newArray.push(item.fileUploadId);
      });
      return newArray;
    }
}
