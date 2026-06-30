import { apiClient } from "./client";

export type ObjectiveLevel = "COMPANY" | "TEAM" | "INDIVIDUAL";
export type ObjectiveStatus = "ON_TRACK" | "AT_RISK" | "OFF_TRACK";

export type Objective = {
  id: string;
  title: string;
  description: string | null;
  level: ObjectiveLevel;
  ownerUserId: string;
  teamId: string | null;
  cycleId: string;
  status: ObjectiveStatus;
  createdAt: string;
  updatedAt: string;
  owner: { id: string; name: string; email: string };
  team: { id: string; name: string } | null;
  cycle: { id: string; name: string; quarter: number; year: number };
  keyResultsCount: number;
};

export type ObjectiveDetail = Objective & {
  keyResults?: import("./keyResults").KeyResult[];
};

export type CreateObjectiveInput = {
  title: string;
  description?: string;
  level: ObjectiveLevel;
  ownerUserId: string;
  teamId?: string | null;
  cycleId: string;
  status?: ObjectiveStatus;
};

export async function fetchObjectives(): Promise<Objective[]> {
  const { data } = await apiClient.get<Objective[]>("/objectives");
  return data;
}

export async function fetchObjective(id: string): Promise<ObjectiveDetail> {
  const { data } = await apiClient.get<ObjectiveDetail>(`/objectives/${id}`);
  return data;
}

export async function createObjective(
  input: CreateObjectiveInput,
): Promise<Objective> {
  const { data } = await apiClient.post<Objective>("/objectives", input);
  return data;
}
