import type { Address } from "@/types/Address.model";

export default function AddressText({
  address,
}: {
  address: Omit<Address, "id" | "isDefault"> & { isDefault?: boolean };
}) {
  return (
    <address className="min-w-0 break-words text-sm not-italic leading-relaxed text-slate-600">
      <strong className="text-brand-dark">{address.recipientName}</strong>
      {address.isDefault && (
        <span className="ml-3 rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-bold text-indigo-700">
          Predeterminada
        </span>
      )}
      <br />
      {address.street}
      <br />
      {address.city}, {address.state}, C.P. {address.zipCode}, {address.country}
      <br />
      Tel. {address.phone}
      {address.references && (
        <>
          <br />
          Referencias: {address.references}
        </>
      )}
    </address>
  );
}
