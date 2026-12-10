// NGRX
import { createFeatureSelector, createSelector } from '@ngrx/store';
// CRUD
import { QueryResultsModel, HttpExtenstionsModel } from '../../_base/crud';
// State
import { AttributesState } from '../_reducers/attribute.reducers';
import { each } from 'lodash-es';
import { Attribute } from '../_models/attribute.model';

export const selectAttributesState = createFeatureSelector<AttributesState>('attributes');

export const selectAttributeById = (attributeId: string) => createSelector(
  selectAttributesState,
  attributesState => attributesState ? attributesState.entities[attributeId] ?? null : null
);

export const selectAttributesPageLoading = createSelector(
  selectAttributesState,
  attributesState => attributesState.listLoading
);

export const selectAttributesActionLoading = createSelector(
  selectAttributesState,
  attributesState => attributesState.actionsloading
);

export const selectLastCreatedAttributeId = createSelector(
  selectAttributesState,
  attributesState => attributesState.lastCreatedAttributeId
);

export const selectAttributesPageLastQuery = createSelector(
  selectAttributesState,
  attributesState => attributesState.lastQuery
);

export const selectAttributesInStore = createSelector(
  selectAttributesState,
  attributesState => {
    const items: Attribute[] = [];
    each(attributesState.entities, element => {
      if (element) {
        items.push(element);
      }
    });
    const httpExtension = new HttpExtenstionsModel();
    const result: Attribute[] = httpExtension.sortArray(items, attributesState.lastQuery.sortField, attributesState.lastQuery.sortOrder);
    return new QueryResultsModel(result, attributesState.totalCount, '');
  }
);

export const selectAttributesShowInitWaitingMessage = createSelector(
  selectAttributesState,
  attributesState => attributesState.showInitWaitingMessage
);

export const selectHasAttributesInStore = createSelector(
  selectAttributesState,
  queryResult => {
    if (!queryResult.totalCount) {
      return false;
    }
    return true;
  }
);
