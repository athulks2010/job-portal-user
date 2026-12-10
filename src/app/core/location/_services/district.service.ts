import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { apiUrl } from "../../_config/api.config";


const BASE_URL = environment.apiUrl;

@Injectable({
    providedIn : "root",
})
export class DistrictsService{
    constructor(private http : HttpClient) {}

    getDistricts(stateId : string){
        return this.http.get<any>(BASE_URL + apiUrl.getAllDistricts,{
            params: new HttpParams().set('stateId', stateId)
        })
    }
}