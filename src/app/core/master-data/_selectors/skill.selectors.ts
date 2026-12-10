import { createFeatureSelector, createSelector } from '@ngrx/store';
import { QueryResultsModel, HttpExtenstionsModel } from '../../_base/crud';
import { SkillsState } from '../_reducers/skill.reducers';
import { each } from 'lodash-es';
import { Skill } from '../_models/skill.model';

export const selectSkillsState = createFeatureSelector<SkillsState>('skills');

export const selectSkillById = (skillId: string) =>
  createSelector(selectSkillsState, skillsState =>
    skillsState ? skillsState.entities[skillId] ?? null : null
  );

export const selectSkillsPageLoading = createSelector(
  selectSkillsState,
  skillsState => skillsState.listLoading
);

export const selectSkillsActionLoading = createSelector(
  selectSkillsState,
  skillsState => skillsState.actionsloading
);

export const selectLastCreatedSkillId = createSelector(
  selectSkillsState,
  skillsState => skillsState.lastCreatedSkillId
);

export const selectSkillsPageLastQuery = createSelector(
  selectSkillsState,
  skillsState => skillsState.lastQuery
);

export const selectSkillsInStore = createSelector(selectSkillsState, skillsState => {
  const items: Skill[] = [];
  each(skillsState.entities, element => {
    if (element) {
      items.push(element);
    }
  });
  const httpExtension = new HttpExtenstionsModel();
  const result: Skill[] = httpExtension.sortArray(
    items,
    skillsState.lastQuery.sortField,
    skillsState.lastQuery.sortOrder
  );
  return new QueryResultsModel(result, skillsState.totalCount, '');
});

export const selectSkillsShowInitWaitingMessage = createSelector(
  selectSkillsState,
  skillsState => skillsState.showInitWaitingMessage
);

export const selectHasSkillsInStore = createSelector(selectSkillsState, queryResult => {
  if (!queryResult.totalCount) {
    return false;
  }
  return true;
});
