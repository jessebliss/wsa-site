import { headers } from "next/headers";
import { logout } from "@/app/admin/(panel)/actions";
import { AdminNav } from "@/components/admin-nav";
import { ADMIN_DIAG_HEADER, ADMIN_DIAG_TOKEN, redactDiag } from "@/lib/admin-diag";
import { auth } from "@/lib/auth";

const adminLinks: [string, string][] = [
  ["Overview", "/admin"],
  ["Schedule", "/admin/schedule"],
  ["Types", "/admin/types"],
  ["Plans", "/admin/sessions"],
  ["Fees", "/admin/fees"],
  ["Billing", "/admin/billing"],
  ["Participants", "/admin/participants"],
  ["Promo codes", "/admin/promos"],
  ["Waiver", "/admin/waiver"],
  ["Messages", "/admin/contacts"],
  ["Coaches", "/admin/coaches"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const diag = (await headers()).get(ADMIN_DIAG_HEADER) === ADMIN_DIAG_TOKEN;
  try {
    return await renderAdminLayout(children);
  } catch (error) {
    const message = error instanceof Error ? `${error.name}: ${error.message}` : "unknown";
    console.error("admin-layout", message);
    if (diag) return <pre>layout {redactDiag(message)}</pre>;
    throw error;
  }
}

async function renderAdminLayout(children: React.ReactNode) {
  const session = await auth();
  const coach = session?.user?.role === "coach";
  const links: [string, string][] = coach ? [["Availability", "/admin/availability"]] : adminLinks;

  return (
    <div className="min-h-screen">
      <div className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <p className="font-display text-xl uppercase">{coach ? "Coach" : "Admin"}</p>
          <form action={logout}>
            <button className="text-sm font-semibold" type="submit">Log out</button>
          </form>
        </div>
        <AdminNav links={links} />
      </div>
      <div className="mx-auto max-w-6xl px-4 py-6">{children}</div>
    </div>
  );
}
