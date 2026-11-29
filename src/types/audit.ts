export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "INVITE"
  | "REVOKE"
  | "ACCEPT";

export interface AuditActor {
  id: string;
  fullName: string;
  email: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: AuditAction;
  entityType: string;
  entityId?: string | null;
  petId?: string | null;
  summary: string;
  createdAt: string;
  actor?: AuditActor | null;
  pet?: { id: string; name: string } | null;
}

export interface ActivityResponse {
  logs: AuditLog[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    limit: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}
