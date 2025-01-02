declare module 'select-philippines-address' {
    const regions: () => Promise<any>;
    const provinces: (regionCode: string) => Promise<any>;
    const cities: (provinceCode: string) => Promise<any>;
    const barangays: (cityCode: string) => Promise<any>;
    export { regions, provinces, cities, barangays };
  }
  