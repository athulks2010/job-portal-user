export class MenuConfig {
  public defaults: any = {
    aside: {
      self: {},
      items: [
        {
          title: 'Dashboard',
          icon: 'la la-home',
          page: '/employer/dashboard'
        },
        {
          title: 'Company Profile',
          icon: 'la la-user-tie',
          page: '/employer/company-profile'
        },
        {
          title: 'Post A New Job',
          icon: 'la la-paper-plane',
          page: '/employer/dashboard'
        },
        {
          title: 'Manage Jobs',
          icon: 'la la-briefcase',
          page: '/employer/dashboard'
        },
        {
          title: 'All Applicants',
          icon: 'la la-file-invoice',
          page: '/employer/dashboard'
        },
        {
          title: 'Shortlisted Resumes',
          icon: 'la la-bookmark',
          page: '/employer/dashboard'
        },
        {
          title: 'Packages',
          icon: 'la la-box',
          page: '/employer/dashboard'
        },
        {
          title: 'Messages',
          icon: 'la la-comment',
          page: '/employer/dashboard'
        },
        {
          title: 'Resume Alerts',
          icon: 'la la-bell',
          page: '/employer/dashboard'
        },
        {
          title: 'Change Password',
          icon: 'la la-lock',
          page: '/auth/change-password'
        },
        {
          title: 'Find Jobs',
          icon: 'la la-search',
          page: '/jobs'
        }
      ]
    }
  };

  public get configs(): any {
    return this.defaults;
  }
}
