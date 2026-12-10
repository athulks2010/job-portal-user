import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { apiUrl } from "../../_config/api.config";


const BASE_URL = environment.apiUrl;

@Injectable({
    providedIn : "root",
})
export class StatesService{
    constructor(private http : HttpClient) {}

    getStates(countryId : string){
        return this.http.get<any>(BASE_URL + apiUrl.getAllStates,{
            params: new HttpParams().set('countryId', countryId)
        })
    }
}