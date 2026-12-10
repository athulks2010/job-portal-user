// NGRX
import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
// Actions
import { CategoryActions, CategoryActionTypes } from '../_actions/category.actions';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Models
import { Category } from '../_models/category.model';

export interface CategoriesState extends EntityState<Category> {
  listLoading: boolean;
  actionsloading: boolean;
  totalCount: number;
  lastCreatedCategoryId?: string;
  lastQuery: QueryParamsModel;
  showInitWaitingMessage: boolean;
}

export const adapter: EntityAdapter<Category> = createEntityAdapter({
  selectId: (category: Category) => category._id ?? '',
});

export const initialCategoriesState: CategoriesState = adapter.getInitialState({
  listLoading: false,
  actionsloading: false,
  totalCount: 0,
  lastQuery: new QueryParamsModel(),
  lastCreatedCategoryId: undefined,
  showInitWaitingMessage: true
});

export function categoriesReducer(state = initialCategoriesState, action: CategoryActions): CategoriesState {
  switch (action.type) {
    case CategoryActionTypes.CategoriesPageToggleLoading: return {
      ...state, listLoading: action.payload.isLoading, lastCreatedCategoryId: undefined
    };
    case CategoryActionTypes.CategoriesActionToggleLoading: return {
      ...state, actionsloading: action.payload.isLoading
    };
    case CategoryActionTypes.CategoriesPageCancelled: return {
      ...state, listLoading: false, lastQuery: new QueryParamsModel()
    };
    case CategoryActionTypes.CategoriesPageLoaded: {
      return adapter.setAll(action.payload.categories, {
        ...initialCategoriesState,
        totalCount: action.payload.totalCount,
        lastQuery: action.payload.page,
        listLoading: false,
        showInitWaitingMessage: false
      });
    }
    default: return state;
  }
}

export const getCategoryState = createFeatureSelector<CategoriesState>('categories');

export const {
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
} = adapter.getSelectors();
