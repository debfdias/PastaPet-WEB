"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Users } from "lucide-react";
import CollaboratorsPanel from "@/components/CollaboratorsPanel";

export default function CollaboratorsPage() {
  const { status } = useSession();
  const router = useRouter();
  const t = useTranslations("collaborators");

  useEffect(() => {
    // Send anonymous visitors (e.g. opening the invite link while logged out)
    // to login, with a callback so they return here to accept.
    if (status === "unauthenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent("/collaborators")}`);
    }
  }, [status, router]);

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

      <CollaboratorsPanel />
    </div>
  );
}
