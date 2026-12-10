export class Skill {
  _id?: string;
  name?: string;
  /** Job Role `_id` */
  role_id?: string;
  /** Job Role display name */
  role_name?: string;
  isSuspend?: boolean;
  isDelete?: boolean;
  createdAt?: string;
  modifiedAt?: string;
  createdBy?: string;
  modifiedBy?: string;

  clear(): void {
    this._id = undefined;
    this.name = '';
    this.role_id = '';
    this.role_name = '';
    this.isSuspend = false;
    this.isDelete = false;
  }
}
