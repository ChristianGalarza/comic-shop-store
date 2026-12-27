import type { Metadata } from "next";
import CartView from "../components/cart/CartView.component";
import PageShell from "../components/ui/PageShell.component";

export const metadata: Metadata = { title: "Carrito" };

export default function CartPage() {
  return (
    <PageShell title="Tu carrito">
      <CartView />
    </PageShell>
  );
}
