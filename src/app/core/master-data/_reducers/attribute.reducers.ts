// NGRX
import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
// Actions
import { AttributeActions, AttributeActionTypes } from '../_actions/attribute.actions';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Models
import { Attribute } from '../_models/attribute.model';

export interface AttributesState extends EntityState<Attribute> {
  listLoading: boolean;
  actionsloading: boolean;
  totalCount: number;
  lastCreatedAttributeId?: string;
  lastQuery: QueryParamsModel;
  showInitWaitingMessage: boolean;
}

export const adapter: EntityAdapter<Attribute> = createEntityAdapter({
  selectId: (attribute: Attribute) => attribute._id ?? '',
});

export const initialAttributesState: AttributesState = adapter.getInitialState({
  listLoading: false,
  actionsloading: false,
  totalCount: 0,
  lastQuery: new QueryParamsModel(),
  lastCreatedAttributeId: undefined,
  showInitWaitingMessage: true
});

export function attributesReducer(state = initialAttributesState, action: AttributeActions): AttributesState {
  switch (action.type) {
    case AttributeActionTypes.AttributesPageToggleLoading: return {
      ...state, listLoading: action.payload.isLoading, lastCreatedAttributeId: undefined
    };
    case AttributeActionTypes.AttributesActionToggleLoading: return {
      ...state, actionsloading: action.payload.isLoading
    };
    case AttributeActionTypes.AttributesPageCancelled: return {
      ...state, listLoading: false, lastQuery: new QueryParamsModel()
    };
    case AttributeActionTypes.AttributesPageLoaded: {
      return adapter.setAll(action.payload.attributes, {
        ...initialAttributesState,
        totalCount: action.payload.totalCount,
        lastQuery: action.payload.page,
        listLoading: false,
        showInitWaitingMessage: false
      });
    }
    default: return state;
  }
}

export const getAttributeState = createFeatureSelector<AttributesState>('attributes');

export const {
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
} = adapter.getSelectors();
