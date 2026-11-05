import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { bookingService } from "../services/bookingService";
import { customerService } from "../services/customerService";
import { accommodationService } from "../services/accommodationService";
import {
  bookingStatusService,
  paymentMethodService,
  roomTypeService,
} from "../services/masterService";
import { Can } from "@casl/react";
import { ACTIONS, PAGES } from "../constants/permissions";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select";
import { ChevronDown } from "@primeicons/react/chevron-down";
import { Toast } from "primereact/toast";
import type { Accommodation } from "../types/accommodation";
import type { Booking } from "../types/booking";
import type { SelectOption } from "../types/common";
import type { Customer } from "../types/customer";
import type { BookingStatus, PaymentMethod, RoomType } from "../types/master";
import "../styles/App.css";

function BookingPage() {
  const toast = useRef<Toast>(null);
  const [bookingData, setBookingData] = useState<Booking[]>([]);
  const [customerData, setCustomerData] = useState<Customer[]>([]);
  const [accommodationData, setAccommodationData] = useState<Accommodation[]>(
    [],
  );
  const [roomTypeData, setRoomTypeData] = useState<RoomType[]>([]);
  const [statusData, setStatusData] = useState<BookingStatus[]>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<PaymentMethod[]>(
    [],
  );
  const [search, setSearch] = useState("");

  const [customerId, setCustomerId] = useState("");
  const [accommodationId, setAccommodationId] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [statusId, setStatusId] = useState("");
  const [paymentMethodId, setPaymentMethodId] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [totalPrice, setTotalPrice] = useState("");

  const [editId, setEditId] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [viewBooking, setViewBooking] = useState<Booking | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [cancelId, setCancelId] = useState<number | null>(null);

  const fetchBookingData = async () => {
    try {
      setBookingData(await bookingService.getAll());
    } catch (error) {
      console.error("Could not load bookings", error);
    }
  };

  useEffect(() => {
    fetchBookingData();

    customerService
      .getAll()
      .then(setCustomerData)
      .catch((error) => console.error("Could not load customers", error));

    accommodationService
      .getAll()
      .then(setAccommodationData)
      .catch((error) => console.error("Could not load accommodations", error));

    roomTypeService
      .getAll()
      .then(setRoomTypeData)
      .catch((error) => console.error("Could not load room types", error));

    bookingStatusService
      .getAll()
      .then(setStatusData)
      .catch((error) => console.error("Could not load booking status", error));

    paymentMethodService
      .getAll()
      .then(setPaymentMethodData)
      .catch((error) => console.error("Could not load payment methods", error));
  }, []);

  const showError = (error: unknown) => {
    if (axios.isAxiosError(error)) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.response?.data.message ,
      });
    }
  };

  const resetForm = () => {
    setCustomerId("");
    setAccommodationId("");
    setRoomTypeId("");
    setStatusId("");
    setPaymentMethodId("");
    setCheckIn("");
    setCheckOut("");
    setTotalPrice("");
    setEditId(null);
  };

  const handleSaveBooking = async () => {
    if (
      !customerId ||
      !accommodationId ||
      !roomTypeId ||
      !statusId ||
      !paymentMethodId ||
      !checkIn ||
      !checkOut ||
      totalPrice === ""
    ) {
      toast.current?.show({
        severity: "warn",
        summary: "Missing fields",
        detail: "Please fill all fields",
      });
      return;
    }
    if (checkOut <= checkIn) {
      toast.current?.show({
        severity: "warn",
        summary: "Invalid dates",
        detail: "Check-out date must be after check-in date",
      });
      return;
    }

    const booking = {
      customer_id: Number(customerId),
      accommodation_id: Number(accommodationId),
      room_type_id: Number(roomTypeId),
      status_id: Number(statusId),
      payment_method_id: Number(paymentMethodId),
      check_in: checkIn,
      check_out: checkOut,
      total_price: Number(totalPrice),
    };

    try {
      if (editId === null) {
        await bookingService.create(booking);
        toast.current?.show({
          severity: "success",
          summary: "Success",
          detail: "Booking added",
        });
      } else {
        await bookingService.update(editId, booking);
        toast.current?.show({
          severity: "success",
          summary: "Success",
          detail: "Booking updated",
        });
      }
      resetForm();
      setIsDialogOpen(false);
      fetchBookingData();
    } catch (error) {
      showError(error);
    }
  };

  const handleEditBooking = (booking: Booking) => {
    setCustomerId(String(booking.customer_id));
    setAccommodationId(String(booking.accommodation_id));
    setRoomTypeId(String(booking.room_type_id));
    setStatusId(String(booking.status_id));
    setPaymentMethodId(String(booking.payment_method_id));
    setCheckIn(booking.check_in);
    setCheckOut(booking.check_out);
    setTotalPrice(String(booking.total_price));
    setEditId(booking.booking_id);
    setIsDialogOpen(true);
  };

  const handleCancelBooking = async () => {
    if (cancelId === null) return;
    try {
      await bookingService.cancel(cancelId);
      setCancelId(null);
      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Booking cancelled",
      });
      fetchBookingData();
    } catch (error) {
      showError(error);
    }
  };

  const handleDeleteBooking = async () => {
    if (deleteId === null) return;
    try {
      await bookingService.remove(deleteId);
      setDeleteId(null);
      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Booking deleted",
      });
      fetchBookingData();
    } catch (error) {
      showError(error);
    }
  };

  const customerOptions: SelectOption[] = customerData.map((customer) => ({
    label: customer.name,
    value: String(customer.customer_id),
  }));
  const accommodationOptions: SelectOption[] = accommodationData.map(
    (accommodation) => ({
      label: accommodation.name,
      value: String(accommodation.accommodation_id),
    }),
  );
  const roomTypeOptions: SelectOption[] = roomTypeData.map((roomType) => ({
    label: roomType.name,
    value: String(roomType.room_type_id),
  }));
  const statusOptions: SelectOption[] = statusData.map((status) => ({
    label: status.name,
    value: String(status.status_id),
  }));
  const paymentMethodOptions: SelectOption[] = paymentMethodData.map(
    (paymentMethod) => ({
      label: paymentMethod.name,
      value: String(paymentMethod.payment_method_id),
    }),
  );

  const filteredBookings = bookingData.filter((curr) =>
    (curr.customer?.name + " " + curr.accommodation?.name)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const renderSelect = (
    value: string,
    setValue: (value: string) => void,
    options: SelectOption[],
    placeholder: string,
  ) => (
    <Select.Root
      value={value}
      onValueChange={(event: SelectValueChangeEvent) =>
        setValue(String(event.value))
      }
      options={options}
      optionLabel="label"
      optionValue="value"
    >
      <Select.Trigger>
        <Select.Value placeholder={placeholder} />
        <Select.Indicator>
          <ChevronDown />
        </Select.Indicator>
      </Select.Trigger>
      <Select.Portal>
        <Select.Positioner>
          <Select.Popup>
            <Select.List />
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );

  return (
    <main className="user-page">
      <Toast ref={toast} position="top-right" />

      <header className="user-page-header">
        <h1>Bookings</h1>
        <Can I={ACTIONS.CREATE} a={PAGES.BOOKINGS}>
          <Button
            onClick={() => {
              resetForm();
              setIsDialogOpen(true);
            }}
          >
            Add Booking
          </Button>
        </Can>
      </header>

      <input
        className="search-input"
        placeholder="Search by customer or accommodation"
        value={search}
        onChange={(event: ChangeEvent<HTMLInputElement>) =>
          setSearch(event.target.value)
        }
      />

      <div className="user-table-wrap">
        <table className="user-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Accommodation</th>
              <th>Room Type</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={8} className="userpagetext">
                  No bookings found.
                </td>
              </tr>
            ) : (
              filteredBookings.map((booking) => (
                <tr key={booking.booking_id}>
                  <td>{booking.customer?.name}</td>
                  <td>{booking.accommodation?.name}</td>
                  <td>{booking.roomType?.name}</td>
                  <td>{booking.check_in}</td>
                  <td>{booking.check_out}</td>
                  <td>₹{booking.total_price}</td>
                  <td>{booking.status?.name}</td>
                  <td>
                    <div className="btn_space">
                      <button
                        className="link-button"
                        onClick={() => setViewBooking(booking)}
                      >
                        View
                      </button>
                      <Can I={ACTIONS.UPDATE} a={PAGES.BOOKINGS}>
                        <img
                          src="edit.svg"
                          alt="edit"
                          width="16"
                          height="16"
                          onClick={() => handleEditBooking(booking)}
                        />
                        {booking.status?.name !== "Cancelled" && (
                          <button
                            className="link-button"
                            onClick={() => setCancelId(booking.booking_id)}
                          >
                            Cancel
                          </button>
                        )}
                      </Can>
                      <Can I={ACTIONS.DELETE} a={PAGES.BOOKINGS}>
                        <img
                          src="delete.svg"
                          alt="delete"
                          width="16"
                          height="16"
                          onClick={() => setDeleteId(booking.booking_id)}
                        />
                      </Can>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Dialog.Root
        open={isDialogOpen}
        onOpenChange={(event: { value?: boolean }) => {
          if (event.value !== undefined) {
            setIsDialogOpen(event.value);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Popup className="user-modal">
              <Dialog.Header>
                <Dialog.Title>
                  {editId === null ? "Add Booking" : "Edit Booking"}
                </Dialog.Title>
              </Dialog.Header>
              <Dialog.Content>
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <Label>Customer</Label>
                    {renderSelect(
                      customerId,
                      setCustomerId,
                      customerOptions,
                      "Select customer",
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Accommodation</Label>
                    {renderSelect(
                      accommodationId,
                      setAccommodationId,
                      accommodationOptions,
                      "Select accommodation",
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Room Type</Label>
                    {renderSelect(
                      roomTypeId,
                      setRoomTypeId,
                      roomTypeOptions,
                      "Select room type",
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="check-in">Check In</Label>
                    <InputText
                      id="check-in"
                      type="date"
                      value={checkIn}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        setCheckIn(event.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="check-out">Check Out</Label>
                    <InputText
                      id="check-out"
                      type="date"
                      value={checkOut}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        setCheckOut(event.target.value)
                      }
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Booking Status</Label>
                    {renderSelect(
                      statusId,
                      setStatusId,
                      statusOptions,
                      "Select status",
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label>Payment Method</Label>
                    {renderSelect(
                      paymentMethodId,
                      setPaymentMethodId,
                      paymentMethodOptions,
                      "Select payment method",
                    )}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="total-price">Amount</Label>
                    <InputText
                      id="total-price"
                      type="number"
                      value={totalPrice}
                      onChange={(event: ChangeEvent<HTMLInputElement>) =>
                        setTotalPrice(event.target.value)
                      }
                    />
                  </div>
                </div>
              </Dialog.Content>
              <Dialog.Footer className="conf_del_btn_space">
                <Dialog.Close
                  as={Button}
                  severity="secondary"
                  variant="outlined"
                  onClick={resetForm}
                >
                  Cancel
                </Dialog.Close>
                <Button onClick={handleSaveBooking}>
                  {editId === null ? "Add" : "Save"}
                </Button>
              </Dialog.Footer>
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={viewBooking !== null}
        onOpenChange={(event: { value?: boolean }) => {
          if (event.value === false) {
            setViewBooking(null);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Popup className="user-modal">
              <Dialog.Header>
                <Dialog.Title>Booking Details</Dialog.Title>
              </Dialog.Header>
              <Dialog.Content>
                {viewBooking && (
                  <div className="details">
                    <p>
                      Customer: {viewBooking.customer?.name} (
                      {viewBooking.customer?.phone})
                    </p>
                    <p>Accommodation: {viewBooking.accommodation?.name}</p>
                    <p>Room Type: {viewBooking.roomType?.name}</p>
                    <p>Check In: {viewBooking.check_in}</p>
                    <p>Check Out: {viewBooking.check_out}</p>
                    <p>Amount: ₹{viewBooking.total_price}</p>
                    <p>Payment Method: {viewBooking.paymentMethod?.name}</p>
                    <p>Status: {viewBooking.status?.name}</p>
                    <p>Created By: {viewBooking.createdBy?.name}</p>
                    <p>
                      Created At:
                      {new Date(viewBooking.created_at).toLocaleString()}
                    </p>
                  </div>
                )}
              </Dialog.Content>
              <Dialog.Footer className="conf_del_btn_space">
                <Button
                  severity="secondary"
                  onClick={() => setViewBooking(null)}
                >
                  Close
                </Button>
              </Dialog.Footer>
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={cancelId !== null}
        onOpenChange={(event: { value?: boolean }) => {
          if (event.value === false) {
            setCancelId(null);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Popup className="user-modal">
              <Dialog.Header>
                <Dialog.Title>Cancel Booking?</Dialog.Title>
              </Dialog.Header>
              <Dialog.Content>
                <p>The status of this booking will be changed to Cancelled.</p>
              </Dialog.Content>
              <Dialog.Footer className="conf_del_btn_space">
                <Button
                  severity="secondary"
                  variant="outlined"
                  onClick={() => setCancelId(null)}
                >
                  No
                </Button>
                <Button severity="danger" onClick={handleCancelBooking}>
                  Yes, Cancel
                </Button>
              </Dialog.Footer>
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>

      <Dialog.Root
        open={deleteId !== null}
        onOpenChange={(event: { value?: boolean }) => {
          if (event.value === false) {
            setDeleteId(null);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Popup className="user-modal">
              <Dialog.Header>
                <Dialog.Title>Delete Booking?</Dialog.Title>
              </Dialog.Header>
              <Dialog.Content>
                <p>
                  This action cannot be undone. This booking will be permanently
                  removed.
                </p>
              </Dialog.Content>
              <Dialog.Footer className="conf_del_btn_space">
                <Button
                  severity="secondary"
                  variant="outlined"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </Button>
                <Button severity="danger" onClick={handleDeleteBooking}>
                  Delete
                </Button>
              </Dialog.Footer>
            </Dialog.Popup>
          </Dialog.Positioner>
        </Dialog.Portal>
      </Dialog.Root>
    </main>
  );
}

export default BookingPage;
