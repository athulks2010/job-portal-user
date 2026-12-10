// NGRX
import { Action } from '@ngrx/store';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Models
import { Attribute } from '../_models/attribute.model';

export enum AttributeActionTypes {
  AllAttributesRequested = '[Attributes Module] All Attributes Requested',
  AllAttributesLoaded = '[Attributes API] All Attributes Loaded',
  AttributesPageRequested = '[Attributes List Page] Attributes Page Requested',
  AttributesPageLoaded = '[Attributes API] Attributes Page Loaded',
  AttributesPageCancelled = '[Attributes API] Attributes Page Cancelled',
  AttributesPageToggleLoading = '[Attributes] Attributes Page Toggle Loading',
  AttributesActionToggleLoading = '[Attributes] Attributes Action Toggle Loading'
}

export class AttributesPageLoaded implements Action {
  readonly type = AttributeActionTypes.AttributesPageLoaded;
  constructor(public payload: { attributes: Attribute[], totalCount: number, page: QueryParamsModel }) { }
}

export class AttributesPageCancelled implements Action {
  readonly type = AttributeActionTypes.AttributesPageCancelled;
}

export class AttributesPageToggleLoading implements Action {
  readonly type = AttributeActionTypes.AttributesPageToggleLoading;
  constructor(public payload: { isLoading: boolean }) { }
}

export class AttributesPageRequested implements Action {
  readonly type = AttributeActionTypes.AttributesPageRequested;
  constructor(public payload: { page: QueryParamsModel }) { }
}

export class AttributesActionToggleLoading implements Action {
  readonly type = AttributeActionTypes.AttributesActionToggleLoading;
  constructor(public payload: { isLoading: boolean }) { }
}

export type AttributeActions = AttributesPageLoaded
  | AttributesPageCancelled
  | AttributesPageToggleLoading
  | AttributesPageRequested
  | AttributesActionToggleLoading;
