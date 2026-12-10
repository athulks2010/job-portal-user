import { createFeatureSelector, createSelector } from '@ngrx/store';
import { adapter, CountriesState } from '../_reducers/country.reducer';


export const selectCountriesState = createFeatureSelector<CountriesState>('country')

export const { selectAll: selectAllCountries, selectEntities: selectCountryEntities } =
  adapter.getSelectors(selectCountriesState);

export const selectCountryById = (countryId: string) => createSelector(
    selectCountriesState,
    countriesState => countriesState? countriesState.entities[countryId]??null:null
);