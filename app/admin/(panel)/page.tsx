import Link from "next/link";
import { headers } from "next/headers";
import { toTransactionRow, TransactionRows } from "@/components/transaction-rows";
import { ADMIN_DIAG_HEADER, ADMIN_DIAG_TOKEN, redactDiag } from "@/lib/admin-diag";
import { recentInvoices } from "@/lib/invoices";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const diag = (await headers()).get(ADMIN_DIAG_HEADER) === ADMIN_DIAG_TOKEN;
  try {
    return await renderAdminHome();
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String((error as { code?: unknown }).code ?? "") : "";
    const message = error instanceof Error ? `${error.name} ${code}: ${error.message}` : "unknown";
    console.error("admin-overview", message);
    if (diag) return <pre>overview {redactDiag(message)}</pre>;
    throw error;
  }
}

async function renderAdminHome() {
  const now = new Date();
  const [upcoming, active, pastDue, messages, transactions] = await Promise.all([
    prisma.trainingSession.count({ where: { status: "SCHEDULED", startsAt: { gte: now } } }),
    prisma.subscription.count({ where: { status: "ACTIVE", paymentMethod: "STRIPE" } }),
    prisma.subscription.count({ where: { status: "PAST_DUE", paymentMethod: "STRIPE" } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    recentInvoices(),
  ]);

  return (
    <div>
      <h1 className="font-display text-4xl uppercase">Overview</h1>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Link href="/admin/schedule" className="rounded-2xl bg-white p-4">
          <p className="text-sm text-muted-foreground">Upcoming sessions</p>
          <p className="font-display text-4xl">{upcoming}</p>
        </Link>
        <Link href="/admin/billing" className="rounded-2xl bg-white p-4">
          <p className="text-sm text-muted-foreground">Active plans</p>
          <p className="font-display text-4xl">{active}</p>
        </Link>
        <Link href="/admin/billing" className="rounded-2xl bg-white p-4">
          <p className="text-sm text-muted-foreground">Past due</p>
          <p className="font-display text-4xl">{pastDue}</p>
        </Link>
      </div>
      <h2 className="mt-8 font-display text-2xl uppercase">Recent transactions</h2>
      <TransactionRows invoices={transactions.map(toTransactionRow)} />
      <h2 className="mt-8 font-display text-2xl uppercase">Recent messages</h2>
      {messages.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No contact messages yet.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {messages.map((message) => (
            <li key={message.id} className="rounded-xl bg-white p-3 text-sm">
              <p className="font-semibold">{message.firstName} {message.lastName}</p>
              <p className="text-muted-foreground">{message.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
