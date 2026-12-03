import Link from "next/link";
import { loadPublicSchedule } from "@/lib/public-schedule-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plans" };

const cardClass =
  "group flex min-h-44 w-full cursor-pointer flex-col rounded-2xl border border-black/15 bg-background px-5 py-5 text-left hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-muted";
const actionClass =
  "pointer-events-none mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-5 text-center text-base font-semibold text-white group-hover:bg-primary-dark group-active:bg-primary-dark";

export default async function PlansPage() {
  const data = await loadPublicSchedule();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm font-semibold text-primary">Schedule</Link>
      <h1 className="mt-4 font-display text-5xl uppercase">Plans</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Choose a plan to continue to checkout.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data.offeredPlans.length === 0 ? <p className="text-sm text-muted-foreground">No plans are available yet.</p> : null}
        {data.offeredPlans.map((plan) => (
          <Link key={plan.id} href={`/plans/${plan.slug}`} data-plan={plan.name} data-yearly={plan.yearly ? "yes" : undefined} className={cardClass}>
            <span className="block font-display text-3xl uppercase leading-none">{plan.name}</span>
            <span className="mt-3 block font-display text-4xl leading-none">
              {plan.priceLabel}<span className="text-base"> {plan.cadence}</span>
            </span>
            <span className="mt-3 block text-sm leading-snug text-muted-foreground">{plan.detail}</span>
            <span className={actionClass}>Continue to checkout</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
