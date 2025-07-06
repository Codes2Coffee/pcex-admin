interface Dimension {
    length: number;
    width: number;
    height: number;
  }
  
  interface ShippingWeightFee {
    actual_weight: number;
    volumetric_weight: number;
  }
  
  interface ShippingZoneFee {
    local: number;
    provincial: number;
    regional: number;
    national: number;
    international: number;
  }
  
  interface ShippingDeliveryTypeFee {
    regular: number;
    express: number;
    same_day: number;
  }
  
  interface ShippingValuation {
    percentage: number;
    min_amount: number;
    base_price: number;
  }
  
  export interface SettingsData {
    shipping_base_rate: number;
    shipping_weight_fee: ShippingWeightFee;
    shipping_volume_fee: number;
    shipping_volumetric_divisor: number;
    shipping_zone_multiplier_fee: number;
    pouch_sm: Dimension;
    box_md: Dimension;
    box_xl: Dimension;
    pouch_md: Dimension;
    pouch_lg: Dimension;
    pouch_xl: Dimension;
    box_sm: Dimension;
    box_lg: Dimension;
    shipping_zone_fee: ShippingZoneFee;
    shipping_delivery_type_fee: ShippingDeliveryTypeFee;
    shipping_valuation: ShippingValuation;
    tax: number;
    shipping_computation_type: number;
    rate_per_km: number;
  }
  