import type { Accommodation } from "./accommodation";
import type { Customer } from "./customer";
import type { BookingStatus, PaymentMethod, RoomType } from "./master";

export interface Booking {
  booking_id: number;
  customer_id: number;
  accommodation_id: number;
  room_type_id: number;
  status_id: number;
  payment_method_id: number;
  check_in: string;
  check_out: string;
  total_price: string;
  created_at: string;
  customer?: Customer;
  accommodation?: Accommodation;
  roomType?: RoomType;
  status?: BookingStatus;
  paymentMethod?: PaymentMethod;
  createdBy?: { name: string };
}
