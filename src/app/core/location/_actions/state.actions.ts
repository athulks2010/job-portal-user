
import { Action } from '@ngrx/store';

import { State } from '../_models/state.model';
import { Country } from '../_models/country.model';


export enum StateActionTypes {
    StatesRequested = '[API] States Requested',
    StatesLoaded= '[API] States loaded',

}

export class StatesRequested implements Action{
    readonly type= StateActionTypes.StatesRequested;
    constructor(public payload :{countryId : Country["_id"]}) { }
}

export class StatesLoaded implements Action{
    readonly type= StateActionTypes.StatesLoaded
    constructor(public payload :{state : State[]}) { }
}

export type StateAction = StatesRequested |
StatesLoaded