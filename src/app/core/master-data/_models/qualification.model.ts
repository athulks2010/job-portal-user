export interface Specialization {
  name: string;
}

export class Qualification {
  _id?: string;
  name?: string;
  specialization?: Specialization[];
  isSuspend?: boolean;
  isDelete?: boolean;
  createdAt?: string;
  modifiedAt?: string;

  clear(): void {
    this._id = undefined;
    this.name = '';
    this.specialization = [];
    this.isSuspend = false;
    this.isDelete = false;
  }
}
