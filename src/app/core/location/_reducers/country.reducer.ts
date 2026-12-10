import { createFeatureSelector } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';

import { CountryAction, CountryActionTypes } from '../_actions/country.actions';

import { Country } from '../_models/country.model';

export interface CountriesState extends EntityState<Country>{}

export const adapter: EntityAdapter<Country> = createEntityAdapter({
  selectId: (country: Country) => country._id,
});

export const initialCountriesState: CountriesState = adapter.getInitialState()

export function countriesReducer(
    state= initialCountriesState,
    action: CountryAction
): CountriesState{
    switch(action.type){
        case CountryActionTypes.CountriesLoaded:
            return adapter.setAll(action.payload.country, state)
        default:
            return state
    }
}

export const getCountryState = createFeatureSelector<CountriesState>('country');

export const { selectAll, selectEntities } = adapter.getSelectors(getCountryState);