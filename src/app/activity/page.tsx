"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { Activity } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { Button } from "@/components/ui/button";
import ActivityFeed from "@/components/ActivityFeed";
import { getAccountActivity } from "@/services/audit.service";
import { AuditLog } from "@/types/audit";

export default function ActivityPage() {
  const { data: session } = useSession();
  const t = useTranslations("activity");
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const token = session?.user?.token;

  const loadPage = useCallback(
    async (p: number) => {
      if (!token) return;
      try {
        const res = await getAccountActivity(token, p, 20);
        setLogs((prev) => (p === 1 ? res.logs : [...prev, ...res.logs]));
        setHasMore(res.pagination.hasNextPage);
        setPage(p);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [token]
  );

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  return (
    <div className="mx-auto max-w-3xl py-8">
      <div className="mb-6 flex items-center gap-2">
        <Activity className="h-6 w-6 text-deep" />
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
        <div className="rounded-card border border-hair bg-surface p-5">
          <ActivityFeed logs={logs} showPet />
          {hasMore && (
            <div className="mt-4 flex justify-center">
              <Button
                variant="outline"
                disabled={loadingMore}
                onClick={() => {
                  setLoadingMore(true);
                  loadPage(page + 1);
                }}
              >
                {t("loadMore")}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
