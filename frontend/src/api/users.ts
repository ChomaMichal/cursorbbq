import { apiClient } from "./client";

export type UserRole = "ADMIN" | "MANAGER" | "EMPLOYEE";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  teamId: string | null;
  createdAt: string;
  updatedAt: string;
  team: { name: string } | null;
};

export type CreateUserInput = {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  teamId?: string;
};

export async function fetchUsers(): Promise<User[]> {
  const { data } = await apiClient.get<User[]>("/users");
  return data;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  const { data } = await apiClient.post<User>("/users", input);
  return data;
}
