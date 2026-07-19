export interface PublicUser {
  id: string;
  userName: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}
