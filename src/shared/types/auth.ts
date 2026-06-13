export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  createdAt: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  // refresh token is set as an httpOnly cookie by the server
}
