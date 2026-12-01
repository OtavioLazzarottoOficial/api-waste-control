export interface ManagedUser {
  id: string;
  name: string;
  email: string;
  roles: "ADMIN" | "EMPLOYEE";
  active: boolean;
  createdAt: string;
}
