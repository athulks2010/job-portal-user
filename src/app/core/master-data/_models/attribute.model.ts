export class Attribute {
  _id?: string;
  code?: string;
  name?: string;
  attribute_type?: string;
  isSuspend?: boolean;
  isDelete?: boolean;
  createdAt?: string;
  modifiedAt?: string;

  clear(): void {
    this._id = undefined;
    this.code = '';
    this.name = '';
    this.attribute_type = '';
    this.isSuspend = false;
    this.isDelete = false;
  }
}
