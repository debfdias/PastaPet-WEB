"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { toast } from "react-toastify";
import Link from "next/link";
import { Users, ChevronRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { updateUser } from "@/services/users.service";

const inputClass =
  "w-full rounded-ctrl border border-hair bg-panel px-4 py-3 text-ink placeholder:text-faint transition-colors focus:border-mint focus:outline-none focus:ring-4 focus:ring-mint/15";

export default function ProfilePage() {
  const { data: session, update: updateSession } = useSession();
  const t = useTranslations("userProfile");

  const [fullName, setFullName] = useState(session?.user?.fullName || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.token || !session?.user?.id) {
      const errorMessage = t("errors.authenticationRequired");
      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    if (password !== confirmPassword) {
      const errorMessage = t("errors.passwordMismatch");
      setError(errorMessage);
      toast.error(errorMessage);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await updateUser(session.user.token, session.user.id, {
        fullName,
        ...(password && { password }),
      });

      await updateSession({ fullName });

      toast.success(t("success.profileUpdated"), {
        position: "top-right",
        autoClose: 3000,
      });

      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : t("errors.anErrorOccurred");
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayName = session?.user?.fullName || "";
  const initials =
    displayName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() ||
    session?.user?.email?.[0]?.toUpperCase() ||
    "?";

  return (
    <div className="mx-auto max-w-2xl py-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-tint text-xl font-extrabold text-deep">
          {initials}
        </div>
        <div className="min-w-0">
          <h1 className="truncate font-display text-2xl font-extrabold text-ink">
            {displayName || t("title")}
          </h1>
          <p className="truncate text-sm text-muted">{session?.user?.email}</p>
        </div>
      </div>

      {/* Edit form */}
      <div className="rounded-card border border-hair bg-surface p-6 shadow-card">
        <h2 className="mb-4 font-display text-lg font-extrabold text-ink">
          {t("title")}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-ink">
              {t("form.email")}
            </label>
            <input
              type="email"
              value={session?.user?.email || ""}
              disabled
              className="w-full cursor-not-allowed rounded-ctrl border border-hair bg-panel px-4 py-3 text-muted"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-bold text-ink">
              {t("form.fullName")}
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputClass}
              required
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-ink">
                {t("form.newPassword")}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                placeholder={t("form.passwordPlaceholder")}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-ink">
                {t("form.confirmPassword")}
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputClass}
                placeholder={t("form.confirmPasswordPlaceholder")}
              />
            </div>
          </div>

          {error && <p className="text-sm text-coral-fg">{error}</p>}

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t("buttons.updating") : t("buttons.updateProfile")}
            </Button>
          </div>
        </form>
      </div>

      {/* Links */}
      <div className="mt-4 space-y-3">
        <Link
          href="/collaborators"
          className="flex items-center justify-between rounded-card border border-hair bg-surface p-5 shadow-card transition-colors hover:bg-tint"
        >
          <span className="flex items-center gap-3 font-bold text-ink">
            <Users className="h-5 w-5 text-deep" />
            {t("manageCollaborators")}
          </span>
          <ChevronRight className="h-5 w-5 text-faint" />
        </Link>
        <Link
          href="/activity"
          className="flex items-center justify-between rounded-card border border-hair bg-surface p-5 shadow-card transition-colors hover:bg-tint"
        >
          <span className="flex items-center gap-3 font-bold text-ink">
            <Activity className="h-5 w-5 text-deep" />
            {t("viewActivity")}
          </span>
          <ChevronRight className="h-5 w-5 text-faint" />
        </Link>
      </div>
    </div>
  );
}
