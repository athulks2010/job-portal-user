
import { Action } from '@ngrx/store';

import { Country } from '../_models/country.model';


export enum CountryActionTypes {
    CountriesRequested = '[API] Countries Requested',
    CountriesLoaded= '[API] Countries loaded',

}

export class CountriesRequested implements Action{
    readonly type= CountryActionTypes.CountriesRequested;
}

export class CountriesLoaded implements Action{
    readonly type= CountryActionTypes.CountriesLoaded
    constructor(public payload :{country : Country[]}) { }
}

export type CountryAction = CountriesRequested |
CountriesLoaded