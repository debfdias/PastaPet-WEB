import { httpClient } from "@/lib/httpClient";
import { Collaborator, Invitation } from "@/types/collaborator";

export async function getCollaborators(
  token: string
): Promise<{ collaborators: Collaborator[] }> {
  return httpClient.get<{ collaborators: Collaborator[] }>(
    token,
    "/collaborators"
  );
}

export async function inviteCollaborator(
  token: string,
  email: string
): Promise<Collaborator> {
  return httpClient.post<Collaborator>(token, "/collaborators", { email });
}

export async function revokeCollaborator(
  token: string,
  id: string
): Promise<void> {
  await httpClient.delete(token, `/collaborators/${id}`);
}

export async function getInvitations(
  token: string
): Promise<{ invitations: Invitation[] }> {
  return httpClient.get<{ invitations: Invitation[] }>(
    token,
    "/collaborators/invitations"
  );
}

export async function acceptInvitation(
  token: string,
  id: string
): Promise<Collaborator> {
  return httpClient.post<Collaborator>(
    token,
    `/collaborators/${id}/accept`
  );
}
