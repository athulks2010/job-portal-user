import { createFeatureSelector, createSelector } from '@ngrx/store';
import { adapter, DistrictsState } from '../_reducers/district.reducer';


export const selectDistrictsState = createFeatureSelector<DistrictsState>('district')

export const { selectAll: selectAllDistricts, selectEntities: selectDistrictEntities } =
  adapter.getSelectors(selectDistrictsState);

export const selectDistrictById = (districtId: string) => createSelector(
    selectDistrictsState,
    StatesState => StatesState? StatesState.entities[districtId]??null:null
);