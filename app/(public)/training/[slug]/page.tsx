import { notFound, redirect } from "next/navigation";
import { PublicSchedule } from "@/components/public-schedule";
import { INTRO_KEY } from "@/lib/intro";
import { loadPublicSchedule } from "@/lib/public-schedule-data";
import { hiddenFromParentList } from "@/lib/schedule-filter";

export const dynamic = "force-dynamic";

export default async function TrainingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await loadPublicSchedule();
  const type = data.schedule.types.find((item) => item.slug === slug);
  if (!type) notFound();
  if (type.offeringKey === INTRO_KEY) redirect("/intro");
  if (hiddenFromParentList(type.name) || (type.offeringKey && hiddenFromParentList(type.offeringKey))) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <PublicSchedule {...data.schedule} view="coaches" focusType={type} />
    </div>
  );
}
