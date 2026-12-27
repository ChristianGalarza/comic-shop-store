import type { Metadata } from "next";
import AccountView from "../components/account/AccountView.component";
import PageShell from "../components/ui/PageShell.component";
import { safeNext } from "@/libs/safe-next";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage({
  searchParams,
}: PageProps<"/cuenta">) {
  const { next } = await searchParams;

  return (
    <PageShell title="Mi cuenta">
      <AccountView next={safeNext(next)} />
    </PageShell>
  );
}
