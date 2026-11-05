import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  accommodationTypeService,
  bookingStatusService,
  locationService,
  paymentMethodService,
  roomTypeService,
} from "../services/masterService";
import { Can } from "@casl/react";
import { ACTIONS, PAGES } from "../constants/permissions";
import { Toast } from "primereact/toast";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import type {
  AccommodationLocation,
  AccommodationType,
} from "../types/accommodation";
import type { BookingStatus, PaymentMethod, RoomType } from "../types/master";
import "../styles/MasterSetting.css";
import type { PaymentStatus } from "../types/payments";

function MasterSettingPage() {
  const toast = useRef<Toast>(null);
  const [locations, setLocations] = useState<AccommodationLocation[]>([]);
  const [propertyTypes, setPropertyTypes] = useState<AccommodationType[]>([]);
  const [roomCategories, setRoomCategories] = useState<RoomType[]>([]);
  const [bookingStatuses, setBookingStatuses] = useState<BookingStatus[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [roomCategory, setRoomCategory] = useState("");
  const [bookingStatus, setBookingStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editState, setEditState] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editPropertyType, setEditPropertyType] = useState("");
  const [editAccommodationId, setAccommodationId] = useState<number | null>(
    null,
  );
  const [editBookingStatusId, setEditBookingStatusId] = useState<number | null>(
    null,
  );
  const [editBookingStatustype, setEditBookingStatustype] = useState("");
  const [editRoomCategorytype, setEditRoomCategorytype] = useState("");
  const [editRoomCategoryId, setEditRoomCategoryId] = useState<number | null>(
    null,
  );
  const [editPaymentStatusId, setEditPaymentStatusId] = useState<number | null>(
    null,
  );
  const [editPaymentStatustype, setEditPaymentStatustype] = useState("");

  const showError = (error: unknown) => {
    if (axios.isAxiosError(error)) {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: error.response?.data.message,
        life: 3000,
      });
    }
  };

  const loadData = () => {
    locationService
      .getAll()
      .then(setLocations)
      .catch((error) => console.error("Could not load locations", error));

    accommodationTypeService
      .getAll()
      .then(setPropertyTypes)
      .catch((error) => console.error("Could not load property types", error));

    roomTypeService
      .getAll()
      .then(setRoomCategories)
      .catch((error) => console.error("Could not load room categories", error));

    bookingStatusService
      .getAll()
      .then(setBookingStatuses)
      .catch((error) => console.error("Could not load booking status", error));

    paymentMethodService
      .getAll()
      .then(setPaymentMethods)
      .catch((error) => console.error("Could not load payment methods", error));
  };

  useEffect(() => {
    loadData();
  }, []);

  const addLocation = async () => {
    if (city.trim() === "" || state.trim() === "") {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "City and state are required",
        life: 3000,
      });
      return;
    }
    try {
      await locationService.create({
        city: city.trim(),
        state: state.trim(),
      });
      setCity("");
      setState("");
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const addName = async (
    create: (name: string) => Promise<unknown>,
    name: string,
  ) => {
    if (name.trim() === "") {
      toast.current?.show({
        severity: "error",
        summary: "Error",
        detail: "Name is required",
        life: 3000,
      });
      return;
    }
    try {
      await create(name.trim());
      setPropertyType("");
      setRoomCategory("");
      setBookingStatus("");
      setPaymentMethod("");
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const setEditLocationData = async (location: AccommodationLocation) => {
    setEditCity(location.city);
    setEditState(location.state);
    setEditId(location?.location_id);
  };

  // `remove` is a function that deletes one item,
  // e.g. () => roomTypeService.remove(id)
  const deleteItem = async (remove: () => Promise<unknown>) => {
    if (!confirm("Are you sure you want to delete this?")) {
      return;
    }
    try {
      await remove();
      loadData();
    } catch (error) {
      showError(error);
    }
  };
  const handleEditSave = async () => {
    if (editId === null) return;
    try {
      await locationService.update(editId, {
        city: editCity.trim(),
        state: editState.trim(),
      });
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const handleEditPropertySave = async () => {
    if (editAccommodationId === null) return;
    try {
      await accommodationTypeService.update(
        editAccommodationId,
        editPropertyType.trim(),
      );
      loadData();
    } catch (error) {
      showError(error);
    }
  };
  const handleEditRoomCategorySave = async () => {
    if (editRoomCategoryId === null) return;
    try {
      await roomTypeService.update(
        editRoomCategoryId,
        editRoomCategorytype.trim(),
      );
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const handleEditBookingStatusSave = async () => {
    if (editBookingStatusId === null) return;
    try {
      await bookingStatusService.update(
        editBookingStatusId,
        editBookingStatustype.trim(),
      );
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const handleEditPaymentStatusSave = async () => {
    if (editPaymentStatusId === null) return;
    try {
      await paymentMethodService.update(
        editPaymentStatusId,
        editPaymentStatustype.trim(),
      );
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const handleEditPropertyType = (propertytype: AccommodationType) => {
    setEditPropertyType(propertytype.name);
    setAccommodationId(propertytype.accommodation_type_id);
    console.log(propertytype.name, "g");
    console.log(editAccommodationId, "f");
  };

  const handleEditRoomCategory = (roomtype: RoomType) => {
    setEditRoomCategorytype(roomtype.name);
    setEditRoomCategoryId(roomtype.room_type_id);
  };

  const handleEditBookingStatus = (BookingStatus: BookingStatus) => {
    setEditBookingStatustype(BookingStatus.name);
    setEditBookingStatusId(BookingStatus.status_id);
  };

  const handleEditPaymentStatus = (PaymentStatus: PaymentStatus) => {
    setEditPaymentStatustype(PaymentStatus.name);
    setEditPaymentStatusId(PaymentStatus.payment_method_id);
  };
  console.log(editPropertyType);
  return (
    <main className="master-settings">
      <Toast ref={toast} />
      <h1>Dynamic Master Tables</h1>
      <p className="master-description">Dynamic Lookup Management </p>

      <div className="master-settings-grid">
        <Can I={ACTIONS.READ} a={PAGES.LOCATIONS}>
          <section className="master-card">
            <h2>1. Locations</h2>
            <Can I={ACTIONS.CREATE} a={PAGES.LOCATIONS}>
              <div className="master-input-row">
                <InputText
                  className="master-input"
                  placeholder="City"
                  value={city}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setCity(event.target.value)
                  }
                />
                <InputText
                  className="master-input"
                  placeholder="State"
                  value={state}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setState(event.target.value)
                  }
                />
                <Button onClick={addLocation}>+ Add</Button>
              </div>
            </Can>
            <div className="master-values">
              {locations.map((location) => (
                <span className="master-chip" key={location.location_id}>
                  {location.city}, {location.state}
                  <Can I={ACTIONS.UPDATE} a={PAGES.LOCATIONS}>
                    <div className="flex justify-center">
                      <Dialog.Root>
                        <Dialog.Trigger>
                          <img
                            src="edit.svg"
                            alt="edit"
                            width="14"
                            height="14"
                            onClick={() => setEditLocationData(location)}
                          />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                          <Dialog.Backdrop />
                          <Dialog.Positioner>
                            <Dialog.Popup style={{ width: "24rem" }}>
                              <Dialog.Header>
                                <Dialog.Title>Edit Profile</Dialog.Title>
                                <Dialog.HeaderActions></Dialog.HeaderActions>
                              </Dialog.Header>
                              <Dialog.Content>
                                <div className="flex flex-col gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="name">
                                      Enter the City Name
                                    </Label>
                                    <InputText
                                      id="name"
                                      defaultValue={editCity}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) => setEditCity(e.target.value)}
                                      data-autofocus
                                    />
                                  </div>
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="email">
                                      Enter the State
                                    </Label>
                                    <InputText
                                      id="email"
                                      defaultValue={editState}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) => setEditState(e.target.value)}
                                      value={editState}
                                    />
                                  </div>
                                </div>
                              </Dialog.Content>
                              <Dialog.Footer>
                                <Dialog.Close
                                  as={Button}
                                  severity="secondary"
                                  variant="outlined"
                                >
                                  Cancel
                                </Dialog.Close>
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handleEditSave()}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </div>
                  </Can>
                  <Can I={ACTIONS.DELETE} a={PAGES.LOCATIONS}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(() =>
                          locationService.remove(location.location_id),
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={PAGES.ACCOMMODATION_TYPES}>
          <section className="master-card">
            <h2>2. Property Types</h2>
            <Can I={ACTIONS.CREATE} a={PAGES.ACCOMMODATION_TYPES}>
              <div className="master-input-row">
                <InputText
                  className="master-input"
                  placeholder="Property type"
                  value={propertyType}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setPropertyType(event.target.value)
                  }
                />
                <Button
                  onClick={() =>
                    addName(accommodationTypeService.create, propertyType)
                  }
                >
                  Add
                </Button>
              </div>
            </Can>
            <div className="master-values">
              {propertyTypes.map((type) => (
                <span
                  className="master-chip property-chip"
                  key={type.accommodation_type_id}
                >
                  {type.name}
                  <Can I={ACTIONS.UPDATE} a={PAGES.ACCOMMODATION_TYPES}>
                    <div className="flex justify-center">
                      <Dialog.Root>
                        <Dialog.Trigger>
                          <img
                            src="edit.svg"
                            alt="edit"
                            width="14"
                            height="14"
                            onClick={() => handleEditPropertyType(type)}
                          />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                          <Dialog.Backdrop />
                          <Dialog.Positioner>
                            <Dialog.Popup style={{ width: "24rem" }}>
                              <Dialog.Header>
                                <Dialog.Title>Edit Profile</Dialog.Title>
                                <Dialog.HeaderActions></Dialog.HeaderActions>
                              </Dialog.Header>
                              <Dialog.Content>
                                <div className="flex flex-col gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="name">
                                      Enter the Property Name
                                    </Label>
                                    <InputText
                                      id="name"
                                      defaultValue={editPropertyType}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) => setEditPropertyType(e.target.value)}
                                      data-autofocus
                                    />
                                  </div>
                                </div>
                              </Dialog.Content>
                              <Dialog.Footer>
                                <Dialog.Close
                                  as={Button}
                                  severity="secondary"
                                  variant="outlined"
                                >
                                  Cancel
                                </Dialog.Close>
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handleEditPropertySave()}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </div>
                  </Can>
                  <Can I={ACTIONS.DELETE} a={PAGES.ACCOMMODATION_TYPES}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(() =>
                          accommodationTypeService.remove(
                            type.accommodation_type_id,
                          ),
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={PAGES.ROOM_TYPES}>
          <section className="master-card">
            <h2>3. Room Categories</h2>
            <Can I={ACTIONS.CREATE} a={PAGES.ROOM_TYPES}>
              <div className="master-input-row">
                <InputText
                  className="master-input"
                  placeholder="Room category"
                  value={roomCategory}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setRoomCategory(event.target.value)
                  }
                />
                <Button
                  onClick={() => addName(roomTypeService.create, roomCategory)}
                >
                  Add
                </Button>
              </div>
            </Can>
            <div className="master-values">
              {roomCategories.map((room) => (
                <span className="master-chip" key={room.room_type_id}>
                  {room.name}
                  <Can I={ACTIONS.UPDATE} a={PAGES.ROOM_TYPES}>
                    <div className="flex justify-center">
                      <Dialog.Root>
                        <Dialog.Trigger>
                          <img
                            src="edit.svg"
                            alt="edit"
                            width="14"
                            height="14"
                            onClick={() => handleEditRoomCategory(room)}
                          />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                          <Dialog.Backdrop />
                          <Dialog.Positioner>
                            <Dialog.Popup style={{ width: "24rem" }}>
                              <Dialog.Header>
                                <Dialog.Title>Edit Profile</Dialog.Title>
                                <Dialog.HeaderActions></Dialog.HeaderActions>
                              </Dialog.Header>
                              <Dialog.Content>
                                <div className="flex flex-col gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="name">
                                      Enter the City Name
                                    </Label>
                                    <InputText
                                      id="name"
                                      defaultValue={editRoomCategorytype}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditRoomCategorytype(e.target.value)
                                      }
                                      data-autofocus
                                    />
                                  </div>
                                </div>
                              </Dialog.Content>
                              <Dialog.Footer>
                                <Dialog.Close
                                  as={Button}
                                  severity="secondary"
                                  variant="outlined"
                                >
                                  Cancel
                                </Dialog.Close>
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handleEditRoomCategorySave()}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </div>
                  </Can>
                  <Can I={ACTIONS.DELETE} a={PAGES.ROOM_TYPES}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(() =>
                          roomTypeService.remove(room.room_type_id),
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={PAGES.BOOKING_STATUSES}>
          <section className="master-card">
            <h2>4. Booking Status</h2>
            <Can I={ACTIONS.CREATE} a={PAGES.BOOKING_STATUSES}>
              <div className="master-input-row">
                <InputText
                  className="master-input"
                  placeholder="Booking status"
                  value={bookingStatus}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setBookingStatus(event.target.value)
                  }
                />
                <Button
                  onClick={() =>
                    addName(bookingStatusService.create, bookingStatus)
                  }
                >
                  Add
                </Button>
              </div>
            </Can>
            <div className="master-values">
              {bookingStatuses.map((status) => (
                <span className="master-chip" key={status.status_id}>
                  {status.name}
                  <Can I={ACTIONS.UPDATE} a={PAGES.BOOKING_STATUSES}>
                    <div className="flex justify-center">
                      <Dialog.Root>
                        <Dialog.Trigger>
                          <img
                            src="edit.svg"
                            alt="edit"
                            width="14"
                            height="14"
                            onClick={() => handleEditBookingStatus(status)}
                          />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                          <Dialog.Backdrop />
                          <Dialog.Positioner>
                            <Dialog.Popup style={{ width: "24rem" }}>
                              <Dialog.Header>
                                <Dialog.Title>Edit Profile</Dialog.Title>
                                <Dialog.HeaderActions></Dialog.HeaderActions>
                              </Dialog.Header>
                              <Dialog.Content>
                                <div className="flex flex-col gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="name">
                                      Enter the City Name
                                    </Label>
                                    <InputText
                                      id="name"
                                      defaultValue={editBookingStatustype}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditBookingStatustype(e.target.value)
                                      }
                                      data-autofocus
                                    />
                                  </div>
                                </div>
                              </Dialog.Content>
                              <Dialog.Footer>
                                <Dialog.Close
                                  as={Button}
                                  severity="secondary"
                                  variant="outlined"
                                >
                                  Cancel
                                </Dialog.Close>
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handleEditBookingStatusSave()}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </div>
                  </Can>
                  <Can I={ACTIONS.DELETE} a={PAGES.BOOKING_STATUSES}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(() =>
                          bookingStatusService.remove(status.status_id),
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={PAGES.PAYMENT_METHODS}>
          <section className="master-card">
            <h2>5. Payment Methods</h2>
            <Can I={ACTIONS.CREATE} a={PAGES.PAYMENT_METHODS}>
              <div className="master-input-row">
                <InputText
                  className="master-input"
                  placeholder="Payment method"
                  value={paymentMethod}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setPaymentMethod(event.target.value)
                  }
                />
                <Button
                  onClick={() =>
                    addName(paymentMethodService.create, paymentMethod)
                  }
                >
                  Add
                </Button>
              </div>
            </Can>
            <div className="master-values">
              {paymentMethods.map((method) => (
                <span
                  className="master-chip payment-chip"
                  key={method.payment_method_id}
                >
                  {method.name}
                  <Can I={ACTIONS.UPDATE} a={PAGES.PAYMENT_METHODS}>
                    <div className="flex justify-center">
                      <Dialog.Root>
                        <Dialog.Trigger>
                          <img
                            src="edit.svg"
                            alt="edit"
                            width="14"
                            height="14"
                            onClick={() => handleEditPaymentStatus(method)}
                          />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                          <Dialog.Backdrop />
                          <Dialog.Positioner>
                            <Dialog.Popup style={{ width: "24rem" }}>
                              <Dialog.Header>
                                <Dialog.Title>Edit Profile</Dialog.Title>
                                <Dialog.HeaderActions></Dialog.HeaderActions>
                              </Dialog.Header>
                              <Dialog.Content>
                                <div className="flex flex-col gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="name">
                                      Enter the City Name
                                    </Label>
                                    <InputText
                                      id="name"
                                      defaultValue={editPaymentStatustype}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditPaymentStatustype(e.target.value)
                                      }
                                      data-autofocus
                                    />
                                  </div>
                                </div>
                              </Dialog.Content>
                              <Dialog.Footer>
                                <Dialog.Close
                                  as={Button}
                                  severity="secondary"
                                  variant="outlined"
                                >
                                  Cancel
                                </Dialog.Close>
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handleEditPaymentStatusSave()}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </div>
                  </Can>
                  <Can I={ACTIONS.DELETE} a={PAGES.PAYMENT_METHODS}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(() =>
                          paymentMethodService.remove(method.payment_method_id),
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>
      </div>
    </main>
  );
}

export default MasterSettingPage;
