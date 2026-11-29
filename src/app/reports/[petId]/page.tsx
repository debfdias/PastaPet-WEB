"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Activity, Scale, Printer } from "lucide-react";
import { ClipLoader } from "react-spinners";
import { Button } from "@/components/ui/button";
import ReportView from "@/components/reports/ReportView";
import ShareButton from "@/components/reports/ShareButton";
import SymptomModal from "@/components/SymptomModal";
import WeightModal from "@/components/WeightModal";
import { getPetReport, getCachedReport } from "@/services/reports.service";
import { getPetActivity } from "@/services/audit.service";
import ActivityFeed from "@/components/ActivityFeed";
import { printReport } from "@/lib/printReport";
import { PetReport } from "@/types/report";
import { AuditLog } from "@/types/audit";

export default function PetReportPage() {
  const { petId } = useParams<{ petId: string }>();
  const router = useRouter();
  const { data: session } = useSession();
  const t = useTranslations("reports");
  const tActivity = useTranslations("activity");
  // Seed from cache so returning to this page (e.g. after opening an exam
  // file) is instant and doesn't flash a loading spinner.
  const cached = getCachedReport(petId);
  const [report, setReport] = useState<PetReport | null>(cached ?? null);
  const [loading, setLoading] = useState(!cached);
  const [activity, setActivity] = useState<AuditLog[]>([]);
  const [symptomOpen, setSymptomOpen] = useState(false);
  const [weightOpen, setWeightOpen] = useState(false);

  const load = useCallback(async () => {
    if (!session?.user?.token) return;
    const token = session.user.token;
    getPetActivity(token, petId, 1, 30)
      .then((r) => setActivity(r.logs))
      .catch(() => {});
    try {
      const data = await getPetReport(token, petId);
      setReport(data);
    } catch {
      if (!getCachedReport(petId)) setReport(null);
    } finally {
      setLoading(false);
    }
  }, [session, petId]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <ClipLoader size={40} color="#0E7A4A" />
      </div>
    );
  }

  if (!report) {
    return <div className="py-20 text-center text-muted">{t("notFound")}</div>;
  }

  const actions = (
    <>
      <ShareButton petId={petId} />
      <Button variant="outline" onClick={() => printReport(report.pet.name)}>
        <Printer className="h-4 w-4" />
        {t("downloadPdf")}
      </Button>
    </>
  );

  return (
    <div className="mx-auto max-w-6xl py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <button
          onClick={() => router.push("/reports")}
          className="inline-flex cursor-pointer items-center gap-1 text-sm text-muted hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToReports")}
        </button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setSymptomOpen(true)}>
            <Activity className="h-4 w-4" />
            {t("addSymptom")}
          </Button>
          <Button variant="outline" onClick={() => setWeightOpen(true)}>
            <Scale className="h-4 w-4" />
            {t("addWeight")}
          </Button>
        </div>
      </div>

      <ReportView report={report} actions={actions} />

      <section className="mt-6 rounded-card border border-hair bg-surface p-5 print:hidden">
        <h2 className="mb-3 font-display text-lg font-extrabold text-ink">
          {tActivity("petActivityTitle")}
        </h2>
        <ActivityFeed logs={activity} />
      </section>

      <SymptomModal
        isOpen={symptomOpen}
        onClose={() => setSymptomOpen(false)}
        petId={petId}
        onSuccess={load}
      />
      <WeightModal
        isOpen={weightOpen}
        onClose={() => setWeightOpen(false)}
        petId={petId}
        onSuccess={load}
      />
    </div>
  );
}
