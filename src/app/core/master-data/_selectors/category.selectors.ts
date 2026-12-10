// NGRX
import { createFeatureSelector, createSelector } from '@ngrx/store';
// CRUD
import { QueryResultsModel, HttpExtenstionsModel } from '../../_base/crud';
// State
import { CategoriesState } from '../_reducers/category.reducers';
import { each } from 'lodash-es';
import { Category } from '../_models/category.model';

export const selectCategoriesState = createFeatureSelector<CategoriesState>('categories');

export const selectCategoryById = (categoryId: string) => createSelector(
  selectCategoriesState,
  categoriesState => categoriesState ? categoriesState.entities[categoryId] ?? null : null
);

export const selectCategoriesPageLoading = createSelector(
  selectCategoriesState,
  categoriesState => categoriesState.listLoading
);

export const selectCategoriesActionLoading = createSelector(
  selectCategoriesState,
  categoriesState => categoriesState.actionsloading
);

export const selectLastCreatedCategoryId = createSelector(
  selectCategoriesState,
  categoriesState => categoriesState.lastCreatedCategoryId
);

export const selectCategoriesPageLastQuery = createSelector(
  selectCategoriesState,
  categoriesState => categoriesState.lastQuery
);

export const selectCategoriesInStore = createSelector(
  selectCategoriesState,
  categoriesState => {
    const items: Category[] = [];
    each(categoriesState.entities, element => {
      if (element) {
        items.push(element);
      }
    });
    const httpExtension = new HttpExtenstionsModel();
    const result: Category[] = httpExtension.sortArray(
      items,
      categoriesState.lastQuery.sortField,
      categoriesState.lastQuery.sortOrder
    );
    return new QueryResultsModel(result, categoriesState.totalCount, '');
  }
);

export const selectCategoriesShowInitWaitingMessage = createSelector(
  selectCategoriesState,
  categoriesState => categoriesState.showInitWaitingMessage
);

export const selectHasCategoriesInStore = createSelector(
  selectCategoriesState,
  queryResult => {
    if (!queryResult.totalCount) {
      return false;
    }
    return true;
  }
);
