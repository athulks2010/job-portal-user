// NGRX
import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
// Actions
import { QualificationActions, QualificationActionTypes } from '../_actions/qualification.actions';
// CRUD
import { QueryParamsModel } from '../../_base/crud';
// Models
import { Qualification } from '../_models/qualification.model';

export interface QualificationsState extends EntityState<Qualification> {
  listLoading: boolean;
  actionsloading: boolean;
  totalCount: number;
  lastCreatedQualificationId?: string;
  lastQuery: QueryParamsModel;
  showInitWaitingMessage: boolean;
}

export const adapter: EntityAdapter<Qualification> = createEntityAdapter({
  selectId: (qualification: Qualification) => qualification._id ?? '',
});

export const initialQualificationsState: QualificationsState = adapter.getInitialState({
  listLoading: false,
  actionsloading: false,
  totalCount: 0,
  lastQuery: new QueryParamsModel(),
  lastCreatedQualificationId: undefined,
  showInitWaitingMessage: true
});

export function qualificationsReducer(state = initialQualificationsState, action: QualificationActions): QualificationsState {
  switch (action.type) {
    case QualificationActionTypes.QualificationsPageToggleLoading: return {
      ...state, listLoading: action.payload.isLoading, lastCreatedQualificationId: undefined
    };
    case QualificationActionTypes.QualificationsActionToggleLoading: return {
      ...state, actionsloading: action.payload.isLoading
    };
    case QualificationActionTypes.QualificationsPageCancelled: return {
      ...state, listLoading: false, lastQuery: new QueryParamsModel()
    };
    case QualificationActionTypes.QualificationsPageLoaded: {
      return adapter.setAll(action.payload.qualifications, {
        ...initialQualificationsState,
        totalCount: action.payload.totalCount,
        lastQuery: action.payload.page,
        listLoading: false,
        showInitWaitingMessage: false
      });
    }
    default: return state;
  }
}

export const getQualificationState = createFeatureSelector<QualificationsState>('qualifications');

export const {
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
} = adapter.getSelectors();
