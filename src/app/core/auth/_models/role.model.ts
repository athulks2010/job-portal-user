import { Module } from './module.model';

export class Role {
  _id: any;
  isDelete: boolean;
  name: string;
  modules: any[];
  readOnly!: boolean;
  isCore: boolean;
  isDefault: boolean;

  __v: number;
  // UI Presentation Helper Properties
  description?: string;
  usersCount?: number;
  permissionsCount?: number;
  permissionsList?: string[];
  avatarLetter?: string;
  colorClass?: string;
  badgeClass?: string;
  clear(): void {
    this._id = undefined;
    this.isDelete = false;
    this.name = '';
    this.modules = [];
    this.readOnly = false;
    this.isCore = false;
    this.isDefault = false;
    this.__v = 0;
  }
}
