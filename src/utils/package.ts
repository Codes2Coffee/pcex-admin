
export const packageTypes = [
  {
    value: 'pouch',
    label: 'Pouch',
  },
  {
    value: 'box',
    label: 'Box',
  },
  {
    value: 'custom',
    label: 'Custom Package',
  },
];

export const pouchSizes = [
  {
    value: 'pouch_sm',
    label: 'Small (Up to 0.5 kg)',
  },
  {
    value: 'pouch_md',
    label: 'Medium (0.5 - 1 kg)',
  },
  {
    value: 'pouch_lg',
    label: 'Large (1 - 2 kg)',
  },
  {
    value: 'pouch_xl',
    label: 'Extra-Large (2 - 3 kg)',
  },
];
export const boxSizes = [
  {
    value: 'box_sm',
    label: 'Small (Up to 2 kg)',
  },
  {
    value: 'box_md',
    label: 'Medium (2 - 5 kg)',
  },
  {
    value: 'box_lg',
    label: 'Large (5 - 10 kg)',
  },
  {
    value: 'box_xl',
    label: 'Extra-Large (10 - 20 kg)',
  },
];

export const paymentType = [
  {
    value: '1',
    label: 'Cash on Delivery (COD)',
  },
  {
    value: '0',
    label: 'Regular',
  },
];

export const deliveryType = [
  {
    value: 'regular',
    label: 'Standard/Regular',
  },
  // {
  //   value: 'express',
  //   label: 'Express (Door to Door)',
  // },
  // {
  //   value: 'same_day',
  //   label: 'Same Day',
  // },
];

export const paymentMethod = [
  { value: '1', label: 'Bank' },
  { value: '0', label: 'Ewallet' },
];

export const banks = [
  'BDO Unibank (BDO)',
  'Bank of the Philippine Islands (BPI)',
  'Metrobank',
  'Land Bank of the Philippines (Landbank)',
  'Philippine National Bank (PNB)',
  'UnionBank of the Philippines (UnionBank)',
  'Security Bank',
  'China Banking Corporation (Chinabank)',
  'Rizal Commercial Banking Corporation (RCBC)',
  'Development Bank of the Philippines (DBP)',
  'EastWest Bank',
  'Asia United Bank (AUB)',
  'Philippine Savings Bank (PSBank)',
  'UCPB Savings Bank',
  'Maybank Philippines',
  'HSBC Philippines',
  'CIMB Bank Philippines',
  'Tonik Digital Bank',
  'ING Philippines',
  'Philtrust Bank',
  'Bank of Commerce',
  'Robinsons Bank',
  'Sterling Bank of Asia',
  'Others (Please Specify)',
];

export const ewallets = ['GCash', 'PayMaya (Maya)', 'Others (Please Specify)'];

export function findPackageType(
    pouchSizes: { value: string; label: string }[],
    boxSizes: { value: string; label: string }[],
    searchValue: string
  ): { type: string; label: string } {
    if (searchValue === 'custom') {
      return { type: 'custom', label: 'Custom' };
    }
  
    const pouch = pouchSizes.find((pouch) => pouch.value === searchValue);
    if (pouch) {
      return { type: 'pouch', label: pouch.label };
    }
  
    const box = boxSizes.find((box) => box.value === searchValue);
    if (box) {
      return { type: 'box', label: box.label };
    }
  
    return { type: '', label: '' };
  }
  
  export enum PARCEL_ISSUE_TYPE {
    damaged = 7,
    missing = 8,
    mismatched = 9
  }
  