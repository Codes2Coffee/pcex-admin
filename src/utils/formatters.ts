import { deliveryType } from "./package";

// dateFormatter.ts
export const formatIsoDate = (isoDateString: string): string => {
  if (!isoDateString) {
    throw new Error('Invalid date string');
  }

  const date = new Date(isoDateString);

  if (isNaN(date.getTime())) {
    throw new Error('Invalid date format');
  }

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(date);

  return `${formattedDate} At ${formattedTime}`;
};

export const formatIsoDateOnly = (isoDateString: string): string => {
  if (!isoDateString) {
    throw new Error('Invalid date string');
  }

  const date = new Date(isoDateString);

  if (isNaN(date.getTime())) {
    throw new Error('Invalid date format');
  }

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);

  return formattedDate;
};

  
  export function formatToIso(date: Date): string {
    const year = date?.getFullYear();
    const month = String(date?.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed in JavaScript
    const day = String(date?.getDate()).padStart(2, "0");
    const hours = String(date?.getHours()).padStart(2, "0");
    const minutes = String(date?.getMinutes()).padStart(2, "0");
    const seconds = String(date?.getSeconds()).padStart(2, "0");
    const milliseconds = String(date?.getMilliseconds()).padStart(3, "0");
  
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
  }
  
  export function truncateString(str: string, limit: number): string {
    if (str.length <= limit) {
      return str;
    }
    return str.slice(0, limit) + "...";
  }
  
  export function formatToPeso(value: string | number): string {
    const numberValue = typeof value === "string" ? parseFloat(value) : value;
  
    // If the value is not a valid number, return "₱0.00"
    if (isNaN(numberValue)) {
      return "₱0.00";
    }
  
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numberValue);
  }
  
  export function formatToPesoV2(value: string | number): string {
    const numberValue = typeof value === "string" ? parseFloat(value) : value;
  
    // If the value is not a valid number, return "₱0.00"
    if (isNaN(numberValue) || numberValue === null) {
      return "PHP0.00";
    }
  
    // Format with the peso sign and limit to 2 decimal places
    return `PHP${numberValue.toFixed(2)}`;
  }

  export const getDeliveryTypeLabel = (value: string): string => {
    const type = deliveryType.find((type) => type.value === value);
    return type ? type.label : "Unknown Delivery Type";
  };

  interface MaskOptions {
    type?: 'bank' | 'ewallet' ;
    maskChar?: string;       
    visibleStart?: number;   
    visibleEnd?: number;    
    prefix?: string;
  }
  
  export function maskAccountNumber(
    accountNumber: string | undefined,
    options: MaskOptions = {}
  ): string {
    if (!accountNumber) return 'N/A';
    
    const {
      type = 'bank',
      maskChar = '•',
      visibleStart,
      visibleEnd,
      prefix = ''
    } = options;
  
    // Determine visible characters
    let startChars = visibleStart;
    let endChars = visibleEnd;
  
    if (startChars === undefined || endChars === undefined) {
      // Set defaults based on account type
      switch (type) {
        case 'bank':
          startChars = 4;
          endChars = 4;
          break;
        case 'ewallet':
          startChars = 3;
          endChars = 2;
          break;
        default: 
          startChars = 3;
          endChars = 3;
      }
    }
  
    // Sanity checks
    if (accountNumber.length <= startChars + endChars) {
      return prefix ? `${prefix} ${accountNumber}` : accountNumber;
    }
  
    const maskedSection = maskChar.repeat(
      Math.max(accountNumber.length - startChars - endChars, 4)
    );
  
    const result = `${accountNumber.substring(0, startChars)}${maskedSection}${accountNumber.slice(-endChars)}`;
    
    return prefix ? `${prefix} ${result}` : result;
  }

  export const formatAndCapitalize = (input: string): string => {
  return input
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .split(' ') 
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const getAccountTypeLabel = (type: number | string): string => {
  const typeMap: { [key: number]: string } = {
    3: 'REGIONAL',
    2: 'PROVINCIAL',
    1: 'DISTRICT',
    0: 'HUB',
  };

  const numericType = typeof type === 'string' ? parseInt(type) : type;

  return typeMap[numericType] ?? 'UNKNOWN';
};
