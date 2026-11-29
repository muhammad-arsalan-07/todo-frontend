import type { ApiSuccess } from '../types/task';
import type { BackendUser, LoginInput, SignupInput, User } from '../types/auth';
import { api } from './api';

type AuthResponse = ApiSuccess<{ user: BackendUser }>;

function toUser(user: BackendUser): User {
  const { _id, name, email, createdAt } = user;
  return { id: _id, name, email, createdAt };
}

export async function signup(input: SignupInput): Promise<User> {
  const { data } = await api.post<AuthResponse>('/auth/signup', input);
  return toUser(data.data.user);
}

export async function login(input: LoginInput): Promise<User> {
  const { data } = await api.post<AuthResponse>('/auth/login', input);
  return toUser(data.data.user);
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function me(): Promise<User> {
  const { data } = await api.get<AuthResponse>('/auth/me');
  return toUser(data.data.user);
}
