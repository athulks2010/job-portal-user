// NGRX
import { createFeatureSelector, createSelector } from '@ngrx/store';
// CRUD
import { QueryResultsModel, HttpExtenstionsModel } from '../../_base/crud';
// State
import { QualificationsState } from '../_reducers/qualification.reducers';
import { each } from 'lodash-es';
import { Qualification } from '../_models/qualification.model';

export const selectQualificationsState = createFeatureSelector<QualificationsState>('qualifications');

export const selectQualificationById = (qualificationId: string) => createSelector(
  selectQualificationsState,
  qualificationsState => qualificationsState ? qualificationsState.entities[qualificationId] ?? null : null
);

export const selectQualificationsPageLoading = createSelector(
  selectQualificationsState,
  qualificationsState => qualificationsState.listLoading
);

export const selectQualificationsActionLoading = createSelector(
  selectQualificationsState,
  qualificationsState => qualificationsState.actionsloading
);

export const selectLastCreatedQualificationId = createSelector(
  selectQualificationsState,
  qualificationsState => qualificationsState.lastCreatedQualificationId
);

export const selectQualificationsPageLastQuery = createSelector(
  selectQualificationsState,
  qualificationsState => qualificationsState.lastQuery
);

export const selectQualificationsInStore = createSelector(
  selectQualificationsState,
  qualificationsState => {
    const items: Qualification[] = [];
    each(qualificationsState.entities, element => {
      if (element) {
        items.push(element);
      }
    });
    const httpExtension = new HttpExtenstionsModel();
    const result: Qualification[] = httpExtension.sortArray(
      items,
      qualificationsState.lastQuery.sortField,
      qualificationsState.lastQuery.sortOrder
    );
    return new QueryResultsModel(result, qualificationsState.totalCount, '');
  }
);

export const selectQualificationsShowInitWaitingMessage = createSelector(
  selectQualificationsState,
  qualificationsState => qualificationsState.showInitWaitingMessage
);

export const selectHasQualificationsInStore = createSelector(
  selectQualificationsState,
  queryResult => {
    if (!queryResult.totalCount) {
      return false;
    }
    return true;
  }
);
