import { redirect } from "next/navigation";
import { PublicSchedule } from "@/components/public-schedule";
import { loadPublicSchedule } from "@/lib/public-schedule-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Schedule" };

export default async function SchedulePage({
  searchParams,
}: {
  searchParams: Promise<{ training?: string; coach?: string; start?: string }>;
}) {
  const query = await searchParams;
  const data = await loadPublicSchedule(query);
  if (data.redirectTo) redirect(data.redirectTo);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Book a session</p>
      <h1 className="font-display text-5xl uppercase">Schedule</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Times are Eastern. New quarterbacks start with the introduction. Existing clients pick a training.
      </p>
      <PublicSchedule {...data.schedule} view="home" />
    </div>
  );
}
