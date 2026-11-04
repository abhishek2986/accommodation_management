export interface AccommodationLocation {
  location_id: number;
  city: string;
  state: string;
}

export interface AccommodationType {
  accommodation_type_id: number;
  name: string;
}

export interface Accommodation {
  accommodation_id: number;
  name: string;
  address: string;
  location_id: number;
  accommodation_type_id: number;
  location?: AccommodationLocation;
  type?: AccommodationType;
}
