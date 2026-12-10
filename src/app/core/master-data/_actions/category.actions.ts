// NGRX
import { Action } from '@ngrx/store';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Models
import { Category } from '../_models/category.model';

export enum CategoryActionTypes {
  CategoriesPageRequested = '[Categories List Page] Categories Page Requested',
  CategoriesPageLoaded = '[Categories API] Categories Page Loaded',
  CategoriesPageCancelled = '[Categories API] Categories Page Cancelled',
  CategoriesPageToggleLoading = '[Categories] Categories Page Toggle Loading',
  CategoriesActionToggleLoading = '[Categories] Categories Action Toggle Loading'
}

export class CategoriesPageLoaded implements Action {
  readonly type = CategoryActionTypes.CategoriesPageLoaded;
  constructor(public payload: { categories: Category[], totalCount: number, page: QueryParamsModel }) { }
}

export class CategoriesPageCancelled implements Action {
  readonly type = CategoryActionTypes.CategoriesPageCancelled;
}

export class CategoriesPageToggleLoading implements Action {
  readonly type = CategoryActionTypes.CategoriesPageToggleLoading;
  constructor(public payload: { isLoading: boolean }) { }
}

export class CategoriesPageRequested implements Action {
  readonly type = CategoryActionTypes.CategoriesPageRequested;
  constructor(public payload: { page: QueryParamsModel }) { }
}

export class CategoriesActionToggleLoading implements Action {
  readonly type = CategoryActionTypes.CategoriesActionToggleLoading;
  constructor(public payload: { isLoading: boolean }) { }
}

export type CategoryActions = CategoriesPageLoaded
  | CategoriesPageCancelled
  | CategoriesPageToggleLoading
  | CategoriesPageRequested
  | CategoriesActionToggleLoading;
