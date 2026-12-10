export class QueryResultsModel {
	// fields
	items: any[];
	totalCount: number;
	errorMessage: string;
  extra: any;

	constructor(_items: any[] = [], _totalCount: number = 0, _errorMessage: string = '', _extra: any = {}) {
		this.items = _items;
		this.totalCount = _totalCount;
    this.extra = _extra;
	}
}
