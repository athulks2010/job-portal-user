export class MenuConfig {
  public defaults: any = {
    aside: {
      self: {},
      items: [
        {
          title: 'Home',
          icon: 'la la-home',
          page: '/'
        }
      ]
    }
  };

  public get configs(): any {
    return this.defaults;
  }
}
