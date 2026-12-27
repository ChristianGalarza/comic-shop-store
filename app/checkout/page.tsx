import type { Metadata } from "next";
import CheckoutView from "../components/cart/CheckoutView.component";
import PageShell from "../components/ui/PageShell.component";

export const metadata: Metadata = { title: "Finalizar compra" };

export default function CheckoutPage() {
  return (
    <PageShell title="Finalizar compra">
      <CheckoutView />
    </PageShell>
  );
}
