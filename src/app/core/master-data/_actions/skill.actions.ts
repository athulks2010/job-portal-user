import { Action } from '@ngrx/store';
import { QueryParamsModel } from '../../_base/crud';
import { Skill } from '../_models/skill.model';

export enum SkillActionTypes {
  SkillsPageRequested = '[Skills List Page] Skills Page Requested',
  SkillsPageLoaded = '[Skills API] Skills Page Loaded',
  SkillsPageCancelled = '[Skills API] Skills Page Cancelled',
  SkillsPageToggleLoading = '[Skills] Skills Page Toggle Loading',
  SkillsActionToggleLoading = '[Skills] Skills Action Toggle Loading'
}

export class SkillsPageLoaded implements Action {
  readonly type = SkillActionTypes.SkillsPageLoaded;
  constructor(
    public payload: { skills: Skill[]; totalCount: number; page: QueryParamsModel }
  ) {}
}

export class SkillsPageCancelled implements Action {
  readonly type = SkillActionTypes.SkillsPageCancelled;
}

export class SkillsPageToggleLoading implements Action {
  readonly type = SkillActionTypes.SkillsPageToggleLoading;
  constructor(public payload: { isLoading: boolean }) {}
}

export class SkillsPageRequested implements Action {
  readonly type = SkillActionTypes.SkillsPageRequested;
  constructor(public payload: { page: QueryParamsModel }) {}
}

export class SkillsActionToggleLoading implements Action {
  readonly type = SkillActionTypes.SkillsActionToggleLoading;
  constructor(public payload: { isLoading: boolean }) {}
}

export type SkillActions =
  | SkillsPageLoaded
  | SkillsPageCancelled
  | SkillsPageToggleLoading
  | SkillsPageRequested
  | SkillsActionToggleLoading;
