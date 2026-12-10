export interface Country{
    _id: string;
    name: string;
    phoneCode? : string ;
    isoCode?: string ;
    iso3Code?: string ;
    currency? : string ;
    currencyCode?: string ;
    isDelete: boolean;
}