import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OrderView from "../../components/orders/OrderView.component";
import PageShell from "../../components/ui/PageShell.component";
import { textButton } from "../../components/ui/styles";

export const metadata: Metadata = { title: "Detalle del pedido" };

export default async function OrderPage({
  params,
}: PageProps<"/mis-pedidos/[id]">) {
  const { id } = await params;
  if (!/^[1-9]\d{0,9}$/.test(id)) notFound();

  return (
    <PageShell title={`Pedido #${id}`}>
      <p className="mb-8">
        <Link href="/mis-pedidos" className={textButton}>
          Volver a mis pedidos
        </Link>
      </p>
      <OrderView id={Number(id)} />
    </PageShell>
  );
}
