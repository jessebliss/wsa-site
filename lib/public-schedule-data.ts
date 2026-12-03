import { coaches } from "@/lib/content";
import { prisma } from "@/lib/prisma";
import { occupiedCounts } from "@/lib/booking";
import { formatMoney } from "@/lib/money";
import { planCadence, planIsUnlimited } from "@/lib/plan-options";
import { ensureLandingPlans } from "@/lib/landing-plans";
import { loadOpenings } from "@/lib/openings";
import { PRIVATE_QUARTERBACK_KEY, SPEED_PROGRAM, isPrivateQuarterback, matchCoachName } from "@/lib/private-quarterback";
import { loadCoachDisplayEmails } from "@/lib/coach-directory";
import { loadFlagRolePrices } from "@/lib/girls-flag";
import { loadPrivateQuarterbackPrices, loadSavedPrivatePrices, loadSavedSpeedPrices, privateQuarterbackCoachNames } from "@/lib/private-quarterback-data";
import { isPlaceholderCoach, parentCoachNames } from "@/lib/schedule-filter";
import { coachSlug } from "@/lib/slug";
import { etDayKey, etToUtc, shiftMonth } from "@/lib/time";
import { ensureTrainingTypes, loadTrainingTypes } from "@/lib/training-types";
import { extendSeriesHorizon } from "@/lib/series";

export type PublicPlanCard = {
  id: string;
  slug: string;
  name: string;
  priceLabel: string;
  cadence: string;
  detail: string;
  yearly: boolean;
};

function planDetail(plan: { sessionsPerMonth: number; billingInterval: string }) {
  if (planIsUnlimited(plan.sessionsPerMonth)) {
    return plan.billingInterval === "YEAR"
      ? "Unlimited group times. One charge per year."
      : "Unlimited group times each month.";
  }
  return `${plan.sessionsPerMonth} group times each month.`;
}

export async function loadPublicSchedule(query: { training?: string; coach?: string; start?: string } = {}) {
  const todayKey = etDayKey(new Date());
  await extendSeriesHorizon(todayKey);
  await ensureTrainingTypes();
  const landingRows = await ensureLandingPlans();
  const landingIds = new Set(landingRows.map((plan) => plan.id));
  const currentMonth = todayKey.slice(0, 7);
  const maxMonth = shiftMonth(currentMonth, 5);
  const rangeStart = etToUtc(todayKey, "00:00");
  const rangeEnd = etToUtc(`${shiftMonth(maxMonth, 1)}-01`, "00:00");
  const [sessions, plans, openings, types, retired] = await Promise.all([
    prisma.trainingSession.findMany({
      where: { status: { in: ["SCHEDULED", "CANCELED"] }, startsAt: { gte: rangeStart, lt: rangeEnd } },
      orderBy: { startsAt: "asc" },
    }),
    prisma.plan.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    loadOpenings(todayKey, etDayKey(new Date(rangeEnd.getTime() - 60 * 1000))),
    loadTrainingTypes(),
    prisma.retiredCoach.findMany({ select: { coachName: true } }),
  ]);
  const retiredNames = new Set(retired.map((row) => row.coachName));
  const counts = await occupiedCounts(sessions.map((session) => session.id));
  const publicOpenings = Object.fromEntries(
    Object.entries(openings).filter(([name]) => !isPlaceholderCoach(name)),
  );
  const privateCoachNames = privateQuarterbackCoachNames(
    sessions
      .filter((session) => {
        if (!session.coach || isPlaceholderCoach(session.coach) || !isPrivateQuarterback(session)) return false;
        return session.capacity - (counts.get(session.id) ?? 0) > 0;
      })
      .map((session) => session.coach as string),
  );
  for (const name of Object.keys(publicOpenings)) {
    if (!privateCoachNames.includes(name)) privateCoachNames.push(name);
  }
  const speedCoachNames = Array.from(
    new Set(
      sessions
        .filter((session) => session.program === SPEED_PROGRAM)
        .flatMap((session) => parentCoachNames(session)),
    ),
  );
  const wantsSpeed = query.training === "speed";
  const wantsQuarterback = query.training === "quarterback";
  const requestedCoach = wantsQuarterback
    ? matchCoachName(query.coach ?? "", privateCoachNames)
    : wantsSpeed
      ? matchCoachName(query.coach ?? "", speedCoachNames)
      : "";
  const linkedCoach = isPlaceholderCoach(requestedCoach) ? "" : requestedCoach;
  if (wantsQuarterback && linkedCoach && !privateCoachNames.includes(linkedCoach)) privateCoachNames.push(linkedCoach);
  for (let index = privateCoachNames.length - 1; index >= 0; index -= 1) {
    if (retiredNames.has(privateCoachNames[index])) privateCoachNames.splice(index, 1);
  }
  const speedType = types.find((type) => type.offeringKey === `program:${SPEED_PROGRAM}`);
  const privateType = types.find((type) => type.offeringKey === PRIVATE_QUARTERBACK_KEY);
  const linkedType = wantsSpeed ? speedType : wantsQuarterback ? privateType : null;
  let redirectTo = "";
  if (query.start === "new" || query.start === "new-coach") redirectTo = "/intro";
  else if (linkedType?.slug) {
    redirectTo = linkedCoach
      ? `/training/${linkedType.slug}/${coachSlug(linkedCoach)}`
      : `/training/${linkedType.slug}`;
  }
  const [privatePrices, speedPrices, savedPrivatePrices, coachEmails, flagPrices] = await Promise.all([
    loadPrivateQuarterbackPrices(privateCoachNames),
    loadSavedSpeedPrices(),
    loadSavedPrivatePrices(),
    loadCoachDisplayEmails(),
    loadFlagRolePrices(),
  ]);
  const offeredPlans: PublicPlanCard[] = [
    ...landingRows,
    ...plans.filter((plan) => !landingIds.has(plan.id)),
  ].map((plan) => ({
    id: plan.id,
    slug: plan.slug,
    name: plan.name,
    priceLabel: formatMoney(plan.priceCents),
    cadence: planCadence(plan.billingInterval),
    yearly: plan.billingInterval === "YEAR",
    detail: planDetail(plan),
  }));
  const coachNames = Array.from(
    new Set([
      ...privateCoachNames,
      ...sessions.flatMap((session) => parentCoachNames(session)),
    ]),
  ).filter((name) => !retiredNames.has(name) && !isPlaceholderCoach(name));

  return {
    redirectTo,
    coachNames,
    offeredPlans,
    types,
    schedule: {
      todayKey,
      currentMonth,
      maxMonth,
      openings: publicOpenings,
      portraits: Object.fromEntries(coaches.map((coach) => [coach.name, coach.photo])),
      nowIso: new Date().toISOString(),
      initialTypeId: "",
      initialCoach: "",
      initialStage: query.start === "existing" ? "trainings" as const : "home" as const,
      landingPlans: offeredPlans,
      coachEmails,
      flagPrices,
      speedPrices,
      savedPrivatePrices,
      plans: plans.map((plan) => ({
        program: plan.program,
        color: plan.color,
        active: plan.active,
        sortOrder: plan.sortOrder,
      })),
      types: types.map((type) => ({
        id: type.id,
        name: type.name,
        slug: type.slug,
        description: type.description,
        offeringKey: type.offeringKey,
        sortOrder: type.sortOrder,
      })),
      privateCoaches: privateCoachNames.map((name) => ({ name, priceCents: privatePrices[name] ?? 0 })),
      sessions: sessions.map((session) => ({
        id: session.id,
        kind: session.kind,
        program: session.program,
        typeId: session.typeId,
        title: session.title,
        coach: session.coach,
        coaches: session.coaches,
        status: session.status,
        startsAt: session.startsAt.toISOString(),
        endsAt: session.endsAt.toISOString(),
        capacity: session.capacity,
        spotsLeft: session.capacity - (counts.get(session.id) ?? 0),
        priceCents: session.priceCents,
        location: session.location,
      })),
    },
  };
}
