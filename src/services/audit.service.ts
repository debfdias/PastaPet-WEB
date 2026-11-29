import { httpClient } from "@/lib/httpClient";
import { ActivityResponse } from "@/types/audit";

export async function getAccountActivity(
  token: string,
  page = 1,
  limit = 20
): Promise<ActivityResponse> {
  return httpClient.get<ActivityResponse>(token, "/audit", {
    queryParams: { page, limit },
  });
}

export async function getPetActivity(
  token: string,
  petId: string,
  page = 1,
  limit = 20
): Promise<ActivityResponse> {
  return httpClient.get<ActivityResponse>(token, `/audit/pet/${petId}`, {
    queryParams: { page, limit },
  });
}
