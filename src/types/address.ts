export interface Region {
    id: number;
    psgc_code: string;
    region_code: string;
    region_name: string;
  }
  
  export interface Province {
    region_code: number;
    psgc_code: string;
    province_code: string;
    province_name: string;
  }
  
  export interface City {
    region_desc: string;
    province_code: number;
    psgc_code: string;
    city_code: string;
    city_name: string;
  }
  
  export interface Brgy {
    region_code: string;
    province_code: number;
    psgc_code: string;
    brgy_code: string;
    brgy_name: string;
  }
  