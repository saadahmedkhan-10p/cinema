export type SeatCategory = "standard" | "premium" | "vip";

export type SeatAvailabilityStatus = "available" | "occupied" | "unavailable";

export type CameraPreset = "overview" | "front" | "center" | "rear" | "seat";

export type ScreenPreviewMode = "trailer" | "calibration";

export interface AuditoriumRowConfig {
  rowLabel: string;
  rowIndex: number;
  category: SeatCategory;
  seatCount: number;
  priceMultiplier: number;
}

export interface AuditoriumConfig {
  id: string;
  name: string;
  formatLabel: string;
  width: number;
  length: number;
  ceilingHeight: number;
  screenWidth: number;
  screenHeight: number;
  screenCenterY: number;
  screenZ: number;
  screenCurveDepth: number;
  firstRowZ: number;
  rowPitch: number;
  stepHeight: number;
  seatSpacing: number;
  aisleWidth: number;
  aisleAfterColumns: number[];
  rows: AuditoriumRowConfig[];
}

export interface SeatGeometryData {
  id: string;
  row: string;
  rowIndex: number;
  number: number;
  colIndex: number;
  category: SeatCategory;
  /** World-space 3D coordinates of the seat base center [x, y, z] in meters */
  position: [number, number, number];
  /** World-space 3D coordinates of a seated viewer's eye level [x, y, z] */
  eyePosition: [number, number, number];
  /** Illustrative distance from eye position to screen center in meters */
  screenDistanceMeters: number;
  /** Horizontal offset angle from screen center normal in degrees */
  horizontalAngleDeg: number;
  /** Vertical gaze tilt toward screen center in degrees (positive = looking upward) */
  verticalAngleDeg: number;
  /** Horizontal field-of-view angle subtended by the screen in degrees */
  screenFovDeg: number;
  /** Short descriptive note derived from seat coordinates */
  sightlineNote: string;
  /** Price multiplier relative to screening base price */
  priceMultiplier: number;
}

export interface SeatRuntimeState extends SeatGeometryData {
  status: SeatAvailabilityStatus;
  price: number;
}

export interface CinemaLocation {
  id: string;
  chainId: string;
  name: string;
  city: string;
  district: string;
  address: string;
  auditoriums: AuditoriumConfig[];
}

export interface CinemaChainBrand {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  goldHex: string;
  badgeText: string;
  locations: CinemaLocation[];
}

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  genre: string;
  durationMinutes: number;
  language: string;
  ageRating: string;
  director: string;
  synopsis: string;
  posterUrl: string;
  trailerVideoUrl?: string;
  accentColor: string;
  formats: string[];
}

export interface Screening {
  id: string;
  movieId: string;
  chainId: string;
  locationId: string;
  auditoriumId: string;
  date: string;
  dateLabel: string;
  time: string;
  format: string;
  basePrice: number;
  occupiedSeatIds: string[];
  unavailableSeatIds: string[];
  isDemoData: true;
}

export interface PromoCodeDefinition {
  code: string;
  discountPercent: number;
  description: string;
}

export interface BookingConfirmation {
  reference: string;
  createdAtIso: string;
  chainName: string;
  locationName: string;
  auditoriumName: string;
  movie: Movie;
  screening: Screening;
  seats: Array<{
    id: string;
    row: string;
    number: number;
    category: SeatCategory;
    price: number;
  }>;
  subtotal: number;
  bookingFee: number;
  discountAmount: number;
  total: number;
  promoCode: string | null;
  customerName: string;
  customerEmail: string;
  isSimulated: true;
}
