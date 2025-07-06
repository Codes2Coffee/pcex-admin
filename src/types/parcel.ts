export interface Barangay {
    _id: string;
    main_id: string;
    barangay_name: string;
    barangay_code: string;
    main_city_id: string;
    main_province_id: string;
    main_region_id: string;
  }
  
  export interface City {
    _id: string;
    city_name: string;
    city_code: string;
    province_code: string;
    region_desc: string;
    main_id: string;
    main_province_id: string;
    main_region_id: string;
  }
  
  export interface Province {
    _id: string;
    psgc_code: string;
    province_name: string;
    province_code: string;
    region_code: string;
    main_id: string;
    main_region_id: string;
  }
  
  export interface Region {
    _id: string;
    id: number;
    psgc_code: string;
    region_name: string;
    region_code: string;
    main_id: string;
  }
  
  export interface Address {
    addressLine: string;
    barangay: Barangay;
    city: City;
    postal_code: string;
    province: Province;
    region: Region;
    note?: string; 
  }
  
  export interface Person {
    first_name: string;
    last_name: string;
    middle_name: string;
    phone: string;
    email?: string; 
  }
  
  export interface Package {
    type: string;
    weight: number;
  }
  
  export interface CustomPackageSize {
    length?: number; 
    width?: number; 
    height?: number; 
  }
  
  export interface Item {
    description: string;
    value: number;
  }
  
  export interface HubAddress {
    region: string;
    province: string;
    city: string;
    barangay: string;
    addressLine: string;
    postalCode: string;
  }
  
  export interface LatLng {
    lat: string;
    lng: string;
  }
  
  export interface Hub {
    _id: string;
    name: string;
    owner_first_name: string;
    owner_last_name: string;
    type: number;
    owner_middle_name: string;
    address: HubAddress;
    latLng: LatLng;
    active: boolean;
    co_founder: boolean;
    phone_number: string;
    equity_stake: number;
    created_at: string;
    updated_at: string;
    __v: number;
  }
  
  export interface Shipping {
    valuation: number;
    amount: number;
    total: number;
    discount: number;
  }
  
  export interface Payment {
    type: number;
    account_name?: string; 
    account_number?: string; 
    amount?: number; 
    bank?: string; 
    bank_type?: number; 
  }
  
  export interface Parcel {
    _id: string;
    tracking_number: string;
    sender: Person;
    sender_address: Address;
    receiver: Person;
    receiver_address: Address;
    package: Package;
    custom_package_size?: CustomPackageSize; 
    item: Item;
    origin_hub: Hub[];
    destination_hub: string;
    current_hub: string;
    hubs: string[];
    shipping: Shipping;
    payment: Payment;
    delivery_type: string;
    status: number;
    created_at: string;
    updated_at: string;
    __v: number;
    hub_name: string;
  }