"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import { Users, UserPlus, Check, Trash2, Mail } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { Button } from "@/components/ui/button";
import {
  getCollaborators,
  getInvitations,
  inviteCollaborator,
  revokeCollaborator,
  acceptInvitation,
} from "@/services/collaborators.service";
import { Collaborator, Invitation } from "@/types/collaborator";

export default function CollaboratorsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const t = useTranslations("collaborators");
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toRemove, setToRemove] = useState<Collaborator | null>(null);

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
    // Wait for the session to resolve; send anonymous visitors (e.g. someone
    // opening the invite link while logged out) to the login page, with a
    // callback so they come back here to accept.
    if (status === "loading") return;
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent("/collaborators")}`);
      return;
    }
    load();
  }, [status, load, router]);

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

  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-6 flex items-center gap-2">
        <Users className="h-6 w-6 text-deep" />
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            {t("title")}
          </h1>
          <p className="text-sm text-muted">{t("subtitle")}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <ClipLoader size={40} color="#0E7A4A" />
        </div>
      ) : (
        <div className="space-y-6">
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

          {/* Invite form */}
          <section className="rounded-card border border-hair bg-surface p-5">
            <h2 className="mb-1 font-display text-lg font-extrabold text-ink">
              {t("inviteTitle")}
            </h2>
            <p className="mb-3 text-sm text-muted">{t("inviteDescription")}</p>
            <form onSubmit={handleInvite} className="flex gap-2">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                  className="w-full rounded-ctrl border border-hair bg-panel py-2.5 pl-10 pr-3 text-ink placeholder:text-faint focus:border-mint focus:outline-none"
                />
              </div>
              <Button type="submit" disabled={submitting}>
                <UserPlus className="h-4 w-4" />
                {t("inviteButton")}
              </Button>
            </form>
          </section>

          {/* Members */}
          <section className="rounded-card border border-hair bg-surface p-5">
            <h2 className="mb-3 font-display text-lg font-extrabold text-ink">
              {t("membersTitle")}
            </h2>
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
        </div>
      )}

      {toRemove && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-card bg-surface p-6">
            <h2 className="mb-2 font-display text-xl font-extrabold text-ink">
              {t("removeConfirmTitle")}
            </h2>
            <p className="mb-5 text-sm text-muted">
              {t("removeConfirmText", {
                name: toRemove.member?.fullName || toRemove.invitedEmail,
              })}
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setToRemove(null)}>
                {t("cancel")}
              </Button>
              <button
                onClick={() => {
                  const id = toRemove.id;
                  setToRemove(null);
                  handleRevoke(id);
                }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-btn bg-coral px-4 py-2 text-sm font-extrabold text-white transition-opacity hover:opacity-90"
              >
                <Trash2 className="h-4 w-4" />
                {t("confirmRemove")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
