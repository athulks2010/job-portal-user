export class PageConfig {
  public defaults: any = {
    home: {
      page: {
        title: 'Home',
        breadcrumb: [
          {
            title: 'Home',
            page: '/'
          }
        ]
      }
    }
  };

  public get configs(): any {
    return this.defaults;
  }
}
