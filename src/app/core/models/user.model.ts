export interface User {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'annotator';
  createdAt: Date;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}
