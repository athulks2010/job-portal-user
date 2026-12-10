export class Category {
  _id?: string;
  name?: string;
  parent_id?: string | null;
  isSuspend?: boolean;
  isDelete?: boolean;
  createdAt?: string;
  modifiedAt?: string;

  clear(): void {
    this._id = undefined;
    this.name = '';
    this.parent_id = null;
    this.isSuspend = false;
    this.isDelete = false;
  }
}

export interface CategoryTreeNode extends Category {
  level: number;
  label: string;
  children?: CategoryTreeNode[];
}
