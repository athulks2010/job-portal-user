import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import { DistrictAction, DistrictActionTypes } from '../_actions/district.actions';

import { District } from '../_models/district.model';

export interface DistrictsState extends EntityState<District>{}

export const adapter: EntityAdapter<District> = createEntityAdapter({
  selectId: (District) => District._id,
});

export const initialDistrictsState: DistrictsState = adapter.getInitialState()

export function districtsReducer(
    state= initialDistrictsState,
    action: DistrictAction
): DistrictsState{
    switch(action.type){
        case DistrictActionTypes.DistrictsLoaded:
            return adapter.setAll(action.payload.district, state)
        default:
            return state
    }
}

export const getDistrictsState = createFeatureSelector<DistrictsState>('district');

export const { selectAll, selectEntities } = adapter.getSelectors(getDistrictsState);