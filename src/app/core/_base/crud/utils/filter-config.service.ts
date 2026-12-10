// Angular
import { Injectable } from '@angular/core';
import { QueryParamsModel } from "src/app/core/_base/crud";

@Injectable({
  providedIn: 'root'
})

export class FilterConfigService {

  constructor() { }

  updateFilterByFromQuery(filterBy: any, query: QueryParamsModel) {

    let filterByList = filterBy;
    filterByList.forEach(collection => {
      collection?.value?.forEach(element => {
        element.isChecked = false;
      });
    })


    filterByList.forEach(collection => {
      this.getQueryVariable(query.filter, collection.key).forEach(value => {
        collection.value?.forEach(item => {
          if (item.value === value) {
            item.isChecked = true;
          }
        })
      })
    })


    return filterByList;
  }

  updateQueryStringFromFilterBy(filterBy: any) {
    let queryString = '';
    filterBy.forEach(collection => {
      collection?.value?.forEach(element => {
        if (element.isChecked) {
          queryString = queryString + '&' + collection.key + '=' + element.value;
        }
      });
    })
    return queryString;
  }

  getQueryVariable(query, variable) {
    var vars = query.split('&');
    var results = [];
    for (var i = 0; i < vars.length; i++) {
      var pair = vars[i].split('=');
      if (decodeURIComponent(pair[0]) == variable) {
        // Check if the value is comma separated (backward compatibility or mixed cases)
        // mostly we expect single values now, but splitting by comma covers both cases 
        // if the old format persists in some links.
        var values = decodeURIComponent(pair[1]).split(",");
        values.forEach(val => {
          if (val) results.push(val);
        });
      }
    }
    return results;
  }

  checkQueryString(query) {
    let queryString = '';
    var vars = query.split('&');
    for (var i = 0; i < vars.length; i++) {
      if (vars[i].length > 0) {
        var pair = vars[i].split('=');
        if (decodeURIComponent(pair[1]).length > 0) {
          queryString = queryString + '&' + decodeURIComponent(pair[0]) + '=' + decodeURIComponent(pair[1]);
        }
      }
    }
    return queryString;
  }
}
