export interface SelectOptions {
    label: string;
    value: any;
}


interface Sender {
    first_name: string;
    middle_name: string;
    last_name: string;
    email: string;
    phone: string;
  }
  
  interface Address {
    addressLine: string;
    barangay: string;
    city: string;
    province: string;
    region: string;
    postal_code: string;
    note?: string;
    latLng?: { lat: number; lng: number };
  }
  
  interface Package {
    type: 'custom'|'pouch_sm'|'pouch_md'|'pouch_lg'|'pouch_xl'|'box_sm'|'box_md'|'box_lg'|'box_xl';
    weight: string;
  }
  
  interface CustomPackageSize {
    length: string;
    width: string;
    height: string;
  }
  
  interface Item {
    value: string;
    description: string;
  }

export interface SelectOptions {
    label: string;
    value: any;
}

export interface SenderForm {
    sender: Sender;
    sender_address: Address;
    origin_hub: string;
}

export interface ReceiverForm {
    receiver: Sender;
    receiver_address: Address;
    destination_hub: string;
}
export interface Payment {
  type: string;
  amount: string;
  // bank: string;
  // account_name: string;
  // account_number: string;
  // bank_type: string;
  who_pays: 'sender'|'receiver'
}

export interface PackageForm {
  package: Package;
  custom_package_size: CustomPackageSize;
  item: Item;
  delivery_type: 'regular'|'express'|'same_day';
  // originHub: string;
  // nextHub: string;
  // destinationHub: string;
  payment: Payment;
  with_insurance: boolean;
  fulfillment_method: 'pickup' | 'delivery'
}