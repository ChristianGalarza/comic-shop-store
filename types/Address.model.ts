export interface Address {
  id: number;
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  references: string | null;
  isDefault: boolean;
}

export interface AddressInput {
  recipientName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  references?: string;
  isDefault?: boolean;
}
