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

export const formatIsoDateOnly = (isoDateString?: string | null): string => {
  if (!isoDateString || typeof isoDateString !== 'string') {
    return 'Invalid date';
  }

  const date = new Date(isoDateString);

  if (isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return new Intl.DateTimeFormat('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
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
    type?: 'bank' | 'e-wallet' ;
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
        case 'e-wallet':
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

  interface MaskAccountNameOptions {
    maskChar?: string;
    visibleStart?: number;
    visibleEnd?: number;
    minLength?: number;
  }
  
  export function maskAccountName(
    name: string | undefined,
    options: MaskAccountNameOptions = {}
  ): string {
    if (!name || name.trim().length === 0) return 'N/A';
  
    const {
      maskChar = '•',
      visibleStart = 2,
      visibleEnd = 1,
      minLength = 3
    } = options;
  
    // Return full name if it's too short to mask
    if (name.length <= minLength) {
      return name;
    }
  
    const start = name.substring(0, visibleStart);
    const end = name.substring(name.length - visibleEnd);
    const maskedLength = name.length - visibleStart - visibleEnd;
  
    // If no characters to mask (edge case)
    if (maskedLength <= 0) {
      return `${start}${end}`;
    }
  
    return `${start}${maskChar.repeat(maskedLength)}${end}`;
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
    5: 'REGIONAL',
    4: 'PROVINCIAL',
    3: 'DFO (District)',
    2: 'CFO (Commercial)',
    1: 'HFO (Home)',
  };

  const numericType = typeof type === 'string' ? parseInt(type) : type;

  return typeMap[numericType] ?? 'UNKNOWN';
};

export function getTimeAgo(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 30) return 'Just now';

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  for (const [unit, secondsInUnit] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInUnit);
    
    if (interval >= 1) {
      // Simplified version without the unused unitDisplay
      const abbrevMap: Record<string, string> = {
        minute: 'min',
        hour: 'hr',
        day: 'day',
        week: 'wk',
        month: 'mo',
        year: 'yr'
      };
      
      const displayUnit = abbrevMap[unit] || unit;
      return `${interval} ${displayUnit}${interval === 1 ? '' : 's'} ago`;
    }
  }

  return `${Math.floor(seconds)} secs ago`;
}