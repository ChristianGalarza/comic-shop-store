import Link from "next/link";
import type { CreatedOrder } from "@/types/Order.model";
import Notice from "../ui/Notice.component";

export default function CreatedOrderNotice({
  order: { orderId, checkoutUrl },
}: {
  order: CreatedOrder;
}) {
  return (
    <Notice tone="success">
      Creamos tu pedido #{orderId}. Te estamos llevando a la página de pago…{" "}
      <a href={checkoutUrl} className="font-bold underline">
        Ir a pagar
      </a>{" "}
      o{" "}
      <Link href={`/mis-pedidos/${orderId}`} className="font-bold underline">
        ver el pedido
      </Link>
      .
    </Notice>
  );
}
