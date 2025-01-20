export interface Region {
    _id: string;
    id: number;
    psgc_code: string;
    region_name: string;
    region_code: string;
    main_id: string;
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
  
  export interface Brgy {
    _id: string;
    main_id: string;
    barangay_name: string;
    barangay_code: string;
    main_city_id: string;
    main_province_id: string;
    main_region_id: string;
  }
  