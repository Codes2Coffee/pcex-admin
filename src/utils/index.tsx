import { Address } from '@/types/parcel';
import { Badge } from '@mantine/core';
import {
  IconAlertTriangle,
  IconCheck,
  IconCircleCheck,
  IconCircleDot,
  IconDownload,
  IconPackage,
  IconPencil,
  IconPlus,
  IconQuestionMark,
  IconTruck,
  IconTruckDelivery,
} from '@tabler/icons-react';

export const getDeliveryStatus = (
  statusCode: number,
): { label: string; color: string } => {
  const statusMap: Record<number, { label: string; color: string }> = {
    0: { label: 'Cancelled', color: 'red' },
    1: { label: 'Completed', color: 'green' },
    2: { label: 'Pending', color: 'yellow' },
    3: { label: 'In Transit', color: 'blue' },
    4: { label: 'Received', color: 'purple' },
  };

  return statusMap[statusCode] || { label: 'Unknown Status', color: 'gray' };
};

export const getParcelStatus = (
  statusCode: number,
): { label: string; color: string } => {
  const statusMap: Record<number, { label: string; color: string }> = {
    0: { label: 'Cancelled', color: 'red' },
    1: { label: 'Delivered', color: 'green' }, // completed
    2: { label: 'Pending', color: 'yellow' },
    3: { label: 'In Hub', color: 'blue' },
    4: { label: 'Assigned to Transport', color: 'purple' },
    5: { label: 'In Transit', color: 'teal' },
    6: { label: 'Arrived at Hub', color: 'indigo' },
    7: { label: 'Damaged', color: 'orange' },
    8: { label: 'Missing', color: 'pink' },
    9: { label: 'Mismatched', color: 'grape' },
    10: { label: 'Refunded (Damaged)', color: 'cyan' },
  };

  return statusMap[statusCode] || { label: 'Unknown Status', color: 'gray' };
};

export type PriceParams = {
  baseRate: number;
  actualWeightFee: number;
  volumeWeightFee: number;
  actualWeight: number;
  volumetricWeight: number;
  zoneMultiplier: number;
  computationType: number;
  ratePerKm: number;
  distanceKm: number;
  deliveryTypeFee: number;
  handlingFee: number;
  itemValue: number;
  shippingValuation: {
    base_price: number;
    min_amount: number;
    percentage: number;
  };
};

export const computePrice = (
  params: PriceParams,
): { grandTotal: number; subTotal: number; valuationCharge: number } => {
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
    itemValue,
    shippingValuation,
  } = params;

  const weight = Math.max(actualWeight, volumetricWeight);
  const weightFee =
    actualWeight > volumetricWeight ? actualWeightFee : volumeWeightFee;
  const valuationCharge =
    itemValue <= shippingValuation.min_amount
      ? shippingValuation.base_price
      : itemValue * (shippingValuation.percentage / 100);

  const subTotal =
    baseRate +
    weightFee * weight +
    (computationType === 0 ? zoneMultiplier : ratePerKm * distanceKm);

  const grandTotal = subTotal + deliveryTypeFee + handlingFee + valuationCharge;

  return { grandTotal, subTotal, valuationCharge };
};

export function getShippingZone(origin: Address, destination: Address): string {
  if (origin.city.main_id === destination.city.main_id) {
    return 'local';
  }

  if (origin.province.main_id === destination.province.main_id) {
    return 'provincial';
  }

  if (origin.region.main_id === destination.region.main_id) {
    return 'regional';
  }

  return 'national';
}

export const getZoneMultiplier = (zone: string, shippingZoneFee: any) => {
  switch (zone) {
    case 'local':
      return shippingZoneFee?.local;
    case 'provincial':
      return shippingZoneFee?.provincial;
    case 'regional':
      return shippingZoneFee?.regional;
    case 'national':
      return shippingZoneFee?.national;

    default:
      return shippingZoneFee?.national;
  }
};

enum ActivityType {
  CREATE = 1,
  UPDATE = 2,
  DISPATCH = 3,
  RECEIVE = 5,
  COMPLETED = 6,
}

export const getActivityLogType = (type: number): string => {
  switch (type) {
    case ActivityType.CREATE:
      return 'Created';
    case ActivityType.UPDATE:
      return 'Updated';
    case ActivityType.DISPATCH:
      return 'Dispatched';
    case ActivityType.RECEIVE:
      return 'Received';
    case ActivityType.COMPLETED:
      return 'Completed';
    default:
      return 'Unknown activity type';
  }
};

const activityTypeIcons: { [key: number]: JSX.Element } = {
  [ActivityType.CREATE]: <IconPlus />,
  [ActivityType.UPDATE]: <IconPencil />,
  [ActivityType.DISPATCH]: <IconTruck />,
  [ActivityType.RECEIVE]: <IconDownload />,
  [ActivityType.COMPLETED]: <IconCheck />,
};

export const getActivityLogIcon = (type: number) => {
  return activityTypeIcons[type] || <IconQuestionMark />;
};

export const getParcelStatusIcon = (type: string) => {
  const iconColorMap: any = {
    dispatched: { icon: IconTruckDelivery, color: 'blue' },
    arrived: { icon: IconPackage, color: 'green' },
    missing: { icon: IconAlertTriangle, color: 'red' },
    found_missing: { icon: IconAlertTriangle, color: 'orange' },
    issue_resolved: { icon: IconCircleCheck, color: 'green' },
  };

  const defaultIcon = { icon: IconCircleDot, color: 'gray' };
  const { icon: Icon, color } = iconColorMap[type] || defaultIcon;

  return { Icon, color };
};

export enum VEHICLE_STATUS {
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  REJECTED = 'rejected',
}

type StatusDisplay = {
  label: string;
  color: string;
};

export function getVehicleStatusDisplay(status: string): StatusDisplay {
  switch (status.toLowerCase()) {
    case VEHICLE_STATUS.PENDING:
      return { label: 'Pending', color: 'yellow' };
    case VEHICLE_STATUS.ACTIVE:
      return { label: 'Active', color: 'green' };
    case VEHICLE_STATUS.INACTIVE:
      return { label: 'Inactive', color: 'gray' };
    case VEHICLE_STATUS.REJECTED:
      return { label: 'Rejected', color: 'red' };
    default:
      return { label: 'Unknown', color: 'dark' };
  }
}

export enum REMITTANCE_STATUS {
  PENDING = 'pending',
  FOR_APPROVAL = 'for_approval',
  OVERDUE = 'overdue',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

type StatusInfo = {
  label: string;
  color: string;
};

export const getRemittanceStatusInfo = (status: string): StatusInfo => {
  switch (status) {
    case REMITTANCE_STATUS.PENDING:
      return { label: 'Pending', color: 'yellow' };
    case REMITTANCE_STATUS.FOR_APPROVAL:
      return { label: 'For Approval', color: 'blue' };
    case REMITTANCE_STATUS.OVERDUE:
      return { label: 'Overdue', color: 'orange' };
    case REMITTANCE_STATUS.APPROVED:
      return { label: 'Approved', color: 'green' };
    case REMITTANCE_STATUS.REJECTED:
      return { label: 'Rejected', color: 'red' };
    default:
      return { label: 'Unknown', color: 'dark' };
  }
};

type IPayoutStatus = 'generated' | 'disbursed' | undefined;

export function getPayoutStatus(status: IPayoutStatus) {
  switch (status) {
    case 'generated':
      return <Badge color="blue">Generated</Badge>;
    case 'disbursed':
      return <Badge color="green">Disbursed</Badge>;
    default:
      return <Badge color="gray">Unknown</Badge>;
  }
}
