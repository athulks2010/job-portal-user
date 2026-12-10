import { createFeatureSelector, createSelector } from '@ngrx/store';
import { adapter, StatesState } from '../_reducers/state.reducer';


export const selectStatesState = createFeatureSelector<StatesState>('state')

export const { selectAll: selectAllStates, selectEntities: selectStateEntities } =
  adapter.getSelectors(selectStatesState);

export const selectStateById = (stateId: string) => createSelector(
    selectStatesState,
    StatesState => StatesState? StatesState.entities[stateId]??null:null
);