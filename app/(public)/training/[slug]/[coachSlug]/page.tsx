import { notFound, redirect } from "next/navigation";
import { PublicSchedule } from "@/components/public-schedule";
import { INTRO_KEY } from "@/lib/intro";
import { loadPublicSchedule } from "@/lib/public-schedule-data";
import { hiddenFromParentList } from "@/lib/schedule-filter";
import { findCoachBySlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export default async function TrainingCoachPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; coachSlug: string }>;
  searchParams: Promise<{ role?: string }>;
}) {
  const { slug, coachSlug: coachParam } = await params;
  const query = await searchParams;
  const data = await loadPublicSchedule();
  const type = data.schedule.types.find((item) => item.slug === slug);
  if (!type) notFound();
  if (type.offeringKey === INTRO_KEY) redirect("/intro");
  if (hiddenFromParentList(type.name) || (type.offeringKey && hiddenFromParentList(type.offeringKey))) notFound();
  const coach = findCoachBySlug(data.coachNames, coachParam);
  if (!coach) notFound();
  const role = query.role === "quarterback" || query.role === "athlete" ? query.role : "";
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <PublicSchedule {...data.schedule} view="calendar" focusType={type} focusCoach={coach} focusRole={role} />
    </div>
  );
}
