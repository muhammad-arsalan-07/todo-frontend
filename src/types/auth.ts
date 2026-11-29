export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface BackendUser {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}
