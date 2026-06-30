import { apiClient } from "./client";

export type KeyResult = {
  id: string;
  objectiveId: string;
  title: string;
  startValue: number;
  targetValue: number;
  currentValue: number;
  progress: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateKeyResultInput = {
  objectiveId: string;
  title: string;
  startValue?: number;
  targetValue: number;
  currentValue?: number;
};

export async function fetchKeyResults(
  objectiveId: string,
): Promise<KeyResult[]> {
  const { data } = await apiClient.get<KeyResult[]>("/key-results", {
    params: { objectiveId },
  });
  return data;
}

export async function createKeyResult(
  input: CreateKeyResultInput,
): Promise<KeyResult> {
  const { data } = await apiClient.post<KeyResult>("/key-results", input);
  return data;
}
