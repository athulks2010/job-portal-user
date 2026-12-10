import { User } from '../../auth';
import { UploadFile } from '../../upload/_models/uploadFile.model';

export class Remark {
  _id: string;
  userId: string;
  dataId: string;
  attachments: string[];    
  comments: string;
  title: string;


  clear(): void {
    this._id = undefined;
    this.userId = undefined;
    this.dataId = undefined;
    this.attachments = [];
    this.comments = '';
    this.title = '';
  }
}
