import type { Metadata } from "next";
import OrderList from "../components/orders/OrderList.component";
import PageShell from "../components/ui/PageShell.component";

export const metadata: Metadata = { title: "Mis pedidos" };

export default function OrdersPage() {
  return (
    <PageShell title="Mis pedidos">
      <OrderList />
    </PageShell>
  );
}
