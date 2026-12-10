export interface RoleData {
  _id: string;
  name: string;
  description: string;
  usersCount: number;
  permissionsCount: number;
  badgeClass: string;
  isCore?: boolean;
  isDefault?: boolean;
  permissionsList: string[];
  avatarLetter: string;
  colorClass: string;
}

