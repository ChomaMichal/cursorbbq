import { apiClient } from "./client";

export type Cycle = {
  id: string;
  name: string;
  quarter: number;
  year: number;
  startDate: string;
  endDate: string;
  status: "PLANNING" | "ACTIVE" | "CLOSED";
};

export async function fetchCycles(): Promise<Cycle[]> {
  const { data } = await apiClient.get<Cycle[]>("/cycles");
  return data;
}
