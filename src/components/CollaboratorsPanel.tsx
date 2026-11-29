"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { UserPlus, Check, Trash2, Mail, ChevronDown } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ConfirmDialog";
import {
  getCollaborators,
  getInvitations,
  inviteCollaborator,
  revokeCollaborator,
  acceptInvitation,
} from "@/services/collaborators.service";
import { Collaborator, Invitation } from "@/types/collaborator";

export default function CollaboratorsPanel() {
  const { data: session } = useSession();
  const t = useTranslations("collaborators");
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toRemove, setToRemove] = useState<Collaborator | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);

  const token = session?.user?.token;

  const load = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const [c, i] = await Promise.all([
        getCollaborators(token),
        getInvitations(token),
      ]);
      setCollaborators(c.collaborators);
      setInvitations(i.invitations);
    } catch {
      // leave current state
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const value = email.trim();
    if (!value.includes("@")) {
      toast.error(t("invalidEmail"), { position: "top-right", autoClose: 3000 });
      return;
    }
    setSubmitting(true);
    try {
      await inviteCollaborator(token, value);
      toast.success(t("invitedSuccess"), {
        position: "top-right",
        autoClose: 3000,
      });
      setEmail("");
      setInviteOpen(false);
      await load();
    } catch {
      toast.error(t("errorGeneric"), { position: "top-right", autoClose: 3000 });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!token) return;
    try {
      await revokeCollaborator(token, id);
      toast.success(t("removed"), { position: "top-right", autoClose: 3000 });
      await load();
    } catch {
      toast.error(t("errorGeneric"), { position: "top-right", autoClose: 3000 });
    }
  };

  const handleAccept = async (id: string) => {
    if (!token) return;
    try {
      await acceptInvitation(token, id);
      toast.success(t("accepted"), { position: "top-right", autoClose: 3000 });
      await load();
    } catch {
      toast.error(t("errorGeneric"), { position: "top-right", autoClose: 3000 });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[20vh] items-center justify-center">
        <ClipLoader size={32} color="#0E7A4A" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Invitations received */}
      {invitations.length > 0 && (
        <section className="rounded-card border border-hair bg-surface p-5">
          <h2 className="mb-3 font-display text-lg font-extrabold text-ink">
            {t("invitationsTitle")}
          </h2>
          <div className="space-y-2">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="flex items-center justify-between gap-2 rounded-ctrl bg-panel p-3"
              >
                <p className="text-sm text-ink">
                  {t("invitedBy", {
                    name: inv.owner?.fullName || inv.owner?.email || "",
                  })}
                </p>
                <Button onClick={() => handleAccept(inv.id)}>
                  <Check className="h-4 w-4" />
                  {t("acceptInvite")}
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Members + collapsible invite */}
      <section className="rounded-card border border-hair bg-surface p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-ink">
            {t("membersTitle")}
          </h2>
          <button
            onClick={() => setInviteOpen((o) => !o)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-bold text-deep hover:text-forest"
          >
            <UserPlus className="h-4 w-4" />
            {t("inviteButton")}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${
                inviteOpen ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Collapsible invite form: animates height via grid-rows 0fr -> 1fr */}
        <div
          className={`grid transition-all duration-300 ease-out ${
            inviteOpen
              ? "mb-4 grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <form
              onSubmit={handleInvite}
              className="rounded-ctrl bg-panel p-3"
            >
              <p className="mb-2 text-xs text-muted">
                {t("inviteDescription")}
              </p>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("emailPlaceholder")}
                    className="w-full rounded-ctrl border border-hair bg-surface py-2.5 pl-10 pr-3 text-ink placeholder:text-faint focus:border-mint focus:outline-none"
                  />
                </div>
                <Button type="submit" disabled={submitting}>
                  {t("inviteButton")}
                </Button>
              </div>
            </form>
          </div>
        </div>

        {collaborators.length === 0 ? (
          <p className="py-2 text-sm text-muted">{t("noMembers")}</p>
        ) : (
          <div className="space-y-2">
            {collaborators.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-2 border-b border-hair py-3 last:border-0"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">
                    {c.member?.fullName || c.invitedEmail}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {c.invitedEmail}
                  </p>
                </div>
                <div className="flex flex-shrink-0 items-center gap-2">
                  <span
                    className={`rounded-chip px-2 py-0.5 text-xs ${
                      c.status === "ACCEPTED"
                        ? "bg-success-bg text-success-fg"
                        : "bg-amber-bg text-amber-fg"
                    }`}
                  >
                    {c.status === "ACCEPTED" ? t("active") : t("pending")}
                  </span>
                  <button
                    onClick={() => setToRemove(c)}
                    title={t("remove")}
                    className="cursor-pointer rounded-ctrl p-1.5 text-coral-fg hover:bg-coral-bg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={!!toRemove}
        title={t("removeConfirmTitle")}
        description={
          toRemove
            ? t("removeConfirmText", {
                name: toRemove.member?.fullName || toRemove.invitedEmail,
              })
            : ""
        }
        confirmLabel={t("confirmRemove")}
        cancelLabel={t("cancel")}
        icon={<Trash2 className="h-4 w-4" />}
        onCancel={() => setToRemove(null)}
        onConfirm={() => {
          const id = toRemove?.id;
          setToRemove(null);
          if (id) handleRevoke(id);
        }}
      />
    </div>
  );
}
