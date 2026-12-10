import { Injectable } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { environment } from "src/environments/environment";
import { apiUrl } from "../../_config/api.config";


const BASE_URL = environment.apiUrl;

@Injectable({
    providedIn : "root",
})
export class CountriesService{
    constructor(private http : HttpClient) {}

    getCountries(){
        return this.http.get<any>(BASE_URL + apiUrl.getAllCountries)
    }
}