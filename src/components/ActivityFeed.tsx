"use client";

import { formatDistanceToNow, parseISO } from "date-fns";
import { ptBR, enUS } from "date-fns/locale";
import { useLocale, useTranslations } from "next-intl";
import { AuditLog } from "@/types/audit";

const dotColor: Record<string, string> = {
  CREATE: "bg-mint",
  UPDATE: "bg-sky",
  DELETE: "bg-coral",
  INVITE: "bg-grape",
  ACCEPT: "bg-mint",
  REVOKE: "bg-coral",
};

export default function ActivityFeed({
  logs,
  showPet = false,
}: {
  logs: AuditLog[];
  showPet?: boolean;
}) {
  const t = useTranslations("activity");
  const locale = useLocale();
  const dateLocale = locale === "en" ? enUS : ptBR;

  if (!logs.length) {
    return <p className="py-4 text-sm text-muted">{t("empty")}</p>;
  }

  return (
    <ul className="space-y-3">
      {logs.map((log) => (
        <li
          key={log.id}
          className="flex items-start gap-3 border-b border-hair pb-3 last:border-0"
        >
          <span
            className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${
              dotColor[log.action] ?? "bg-faint"
            }`}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink">
              <span className="font-bold">
                {log.actor?.fullName || t("someone")}
              </span>{" "}
              {t(`actions.${log.action}`)} {t(`entities.${log.entityType}`)}
              {log.summary ? (
                <span className="text-muted">: {log.summary}</span>
              ) : null}
              {showPet && log.pet ? (
                <span className="text-faint"> · {log.pet.name}</span>
              ) : null}
            </p>
            <p className="mt-0.5 text-xs text-faint">
              {formatDistanceToNow(parseISO(log.createdAt), {
                addSuffix: true,
                locale: dateLocale,
              })}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
