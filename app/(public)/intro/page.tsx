import { PublicSchedule } from "@/components/public-schedule";
import { loadPublicSchedule } from "@/lib/public-schedule-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Introduction" };

export default async function IntroPage() {
  const data = await loadPublicSchedule();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <PublicSchedule {...data.schedule} view="intro" />
    </div>
  );
}
