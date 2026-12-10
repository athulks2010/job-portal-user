export class UploadFile {
  originalFileName: string;
  sizeInBytes: number;
  path: string;
  url: string;
  expiryUnix: number;
  _id: string;
  isUploading: boolean;
  contentType: string;
  __v: number;

  clear(): void {
    this.originalFileName = '';
    this.sizeInBytes = 0;
    this.expiryUnix = 0;
    this.path = '';
    this.url = undefined;
    this._id = undefined;
    this.isUploading = false;
    this.contentType = undefined;
    this.__v = 0;
  }
}
