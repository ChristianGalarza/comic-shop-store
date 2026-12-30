import type { Metadata } from "next";
import PullListView from "../components/pull-list/PullListView.component";
import PageShell from "../components/ui/PageShell.component";

export const metadata: Metadata = { title: "Mi pull list" };

export default function PullListPage() {
  return (
    <PageShell
      title="Mi pull list"
      intro="Aquí están los próximos números de las series que sigues. Paga cada uno antes de su fecha límite para que lo pidamos."
    >
      <PullListView />
    </PageShell>
  );
}
