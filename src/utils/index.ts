import { Address } from "@/types/parcel";

export const getDeliveryStatus = (statusCode: number): { label: string; color: string } => {
    const statusMap: Record<number, { label: string; color: string }> = {
      0: { label: 'Cancelled', color: 'red' },
      1: { label: 'Delivered', color: 'green' },
      2: { label: 'Pending', color: 'yellow' },
      3: { label: 'In Transit', color: 'blue' },
    };

    return statusMap[statusCode] || { label: 'Unknown Status', color: 'gray' };
  };

  export const getParcelStatus = (statusCode: number): { label: string; color: string } => {
    const statusMap: Record<number, { label: string; color: string }> = {
      0: { label: "Cancelled", color: "red" },
      1: { label: "Delivered", color: "green" },
      2: { label: "Pending", color: "yellow" },
      3: { label: "In Hub", color: "blue" },
      4: { label: "Assigned", color: "purple" },
      5: { label: "In Transit", color: "teal" },
    };
  
    return statusMap[statusCode] || { label: "Unknown Status", color: "gray" };
  };
  
  export type PriceParams = {
    baseRate: number;
    actualWeightFee:number
    volumeWeightFee: number;
    actualWeight: number;
    volumetricWeight: number;
    zoneMultiplier: number;
    computationType: number;
    ratePerKm: number;
    distanceKm: number;
    deliveryTypeFee: number;
    handlingFee: number;
  };
  
  export const computePrice = (params: PriceParams): { grandTotal: number; subTotal: number } => {
    const {
      baseRate,
      actualWeightFee,
      volumeWeightFee,
      actualWeight,
      volumetricWeight,
      zoneMultiplier,
      computationType,
      ratePerKm,
      distanceKm,
      deliveryTypeFee,
      handlingFee,
    } = params;
  
    const weight = Math.max(actualWeight, volumetricWeight);
    const weightFee = actualWeight > volumetricWeight ? actualWeightFee : volumeWeightFee;
  
    const subTotal =
      baseRate +
      weightFee * weight +
      (computationType === 0 ? zoneMultiplier : ratePerKm * distanceKm);
  
    const grandTotal = subTotal + deliveryTypeFee + handlingFee;
  
    return { grandTotal, subTotal };
  };

  export function getShippingZone(origin: Address, destination: Address): string {
    if (origin.city.main_id === destination.city.main_id) {
      return "local";
    }
    
    if (origin.province.main_id === destination.province.main_id) {
      return "provincial";
    }
    
    if (origin.region.main_id === destination.region.main_id) {
      return "regional";
    }
  
    return "national";
  }