export type CollaboratorStatus = "PENDING" | "ACCEPTED";

export interface CollaboratorUser {
  id: string;
  fullName: string;
  email: string;
}

export interface Collaborator {
  id: string;
  ownerId: string;
  invitedEmail: string;
  memberId?: string | null;
  status: CollaboratorStatus;
  createdAt: string;
  acceptedAt?: string | null;
  member?: CollaboratorUser | null;
}

export interface Invitation {
  id: string;
  ownerId: string;
  invitedEmail: string;
  status: CollaboratorStatus;
  createdAt: string;
  owner?: CollaboratorUser | null;
}
