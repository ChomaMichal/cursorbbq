import { apiClient } from "./client";

export type Team = {
  id: string;
  name: string;
  managerId: string | null;
  memberCount?: number;
  manager?: { id: string; name: string; email: string } | null;
};

export async function fetchTeams(): Promise<Team[]> {
  const { data } = await apiClient.get<Team[]>("/teams");
  return data;
}
