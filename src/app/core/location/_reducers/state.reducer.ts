import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import { StateAction, StateActionTypes } from '../_actions/state.actions';

import { State } from '../_models/state.model';

export interface StatesState extends EntityState<State>{}

export const adapter: EntityAdapter<State> = createEntityAdapter({
  selectId: (State: State) => State._id,
});

export const initialStatesState: StatesState = adapter.getInitialState()

export function statesReducer(
    state= initialStatesState,
    action: StateAction
): StatesState{
    switch(action.type){
        case StateActionTypes.StatesLoaded:
            return adapter.setAll(action.payload.state, state)
        default:
            return state
    }
}

export const getStateState = createFeatureSelector<StatesState>('state');

export const { selectAll, selectEntities } = adapter.getSelectors(getStateState);