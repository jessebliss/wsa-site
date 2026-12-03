import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function LegacyPlanPage({
  params,
  searchParams,
}: {
  params: Promise<{ planId: string }>;
  searchParams: Promise<{ canceled?: string }>;
}) {
  const { planId } = await params;
  const query = await searchParams;
  const plan = await prisma.plan.findUnique({ where: { id: planId }, select: { slug: true } });
  if (!plan) notFound();
  const canceled = query.canceled ? "?canceled=1" : "";
  redirect(`/plans/${plan.slug}${canceled}`);
}
