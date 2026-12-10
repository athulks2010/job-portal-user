// NGRX
import { Action } from '@ngrx/store';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Models
import { Qualification } from '../_models/qualification.model';

export enum QualificationActionTypes {
  QualificationsPageRequested = '[Qualifications List Page] Qualifications Page Requested',
  QualificationsPageLoaded = '[Qualifications API] Qualifications Page Loaded',
  QualificationsPageCancelled = '[Qualifications API] Qualifications Page Cancelled',
  QualificationsPageToggleLoading = '[Qualifications] Qualifications Page Toggle Loading',
  QualificationsActionToggleLoading = '[Qualifications] Qualifications Action Toggle Loading'
}

export class QualificationsPageLoaded implements Action {
  readonly type = QualificationActionTypes.QualificationsPageLoaded;
  constructor(public payload: { qualifications: Qualification[], totalCount: number, page: QueryParamsModel }) { }
}

export class QualificationsPageCancelled implements Action {
  readonly type = QualificationActionTypes.QualificationsPageCancelled;
}

export class QualificationsPageToggleLoading implements Action {
  readonly type = QualificationActionTypes.QualificationsPageToggleLoading;
  constructor(public payload: { isLoading: boolean }) { }
}

export class QualificationsPageRequested implements Action {
  readonly type = QualificationActionTypes.QualificationsPageRequested;
  constructor(public payload: { page: QueryParamsModel }) { }
}

export class QualificationsActionToggleLoading implements Action {
  readonly type = QualificationActionTypes.QualificationsActionToggleLoading;
  constructor(public payload: { isLoading: boolean }) { }
}

export type QualificationActions = QualificationsPageLoaded
  | QualificationsPageCancelled
  | QualificationsPageToggleLoading
  | QualificationsPageRequested
  | QualificationsActionToggleLoading;
