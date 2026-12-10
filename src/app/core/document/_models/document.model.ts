import { User } from '../../auth';
import { UploadFile } from '../../upload/_models/uploadFile.model';

export class Documents {
  _id: string;
  documentName: string;
  documentNumber: string;
  description:string;
  expiry:string;
  dataId: string; 
  attachments: string[];    

  clear(): void {
    this._id = undefined;
    this.documentName= '';
    this.documentNumber = '';
    this.description = '';
    this.expiry = '';
    this.dataId = '';
    this.attachments = [];

  }
}
