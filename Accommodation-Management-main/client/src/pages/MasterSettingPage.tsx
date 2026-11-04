import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { api } from "../lib/api";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import { Toast } from "primereact/toast";
import { Button } from "@primereact/ui/button";
import { InputText } from "@primereact/ui/inputtext";
import type {
  AccommodationLocation,
  AccommodationType,
} from "../types/accommodation";
import type { BookingStatus, PaymentMethod, RoomType } from "../types/master";
import "../styles/MasterSetting.css";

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
    api
      .get("/location")
      .then((response) => setLocations(response.data))
      .catch((error) => console.error("Could not load locations", error));

    api
      .get("/accommodationtype")
      .then((response) => setPropertyTypes(response.data))
      .catch((error) => console.error("Could not load property types", error));

    api
      .get("/roomtype")
      .then((response) => setRoomCategories(response.data))
      .catch((error) => console.error("Could not load room categories", error));

    api
      .get("/bookingstatus")
      .then((response) => setBookingStatuses(response.data))
      .catch((error) => console.error("Could not load booking status", error));

    api
      .get("/payment-methods")
      .then((response) => setPaymentMethods(response.data))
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
      await api.post("/location", {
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

  const addName = async (url: string, name: string) => {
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
      await api.post(url, { name: name.trim() });
      setPropertyType("");
      setRoomCategory("");
      setBookingStatus("");
      setPaymentMethod("");
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const editLocation = async (location: AccommodationLocation) => {
    const newCity = prompt("Enter city", location.city);
    const newState = prompt("Enter state", location.state);
    if (!newCity || !newState) {
      return;
    }
    try {
      await api.patch(
        `/location/${location.location_id}`,
        {
          city: newCity.trim(),
          state: newState.trim(),
        },
      );
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const editName = async (url: string, oldName: string) => {
    const newName = prompt("Enter new name", oldName);
    if (!newName || newName.trim() === "") {
      return;
    }
    try {
      await api.patch(url, { name: newName.trim() });
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const deleteItem = async (url: string) => {
    if (!confirm("Are you sure you want to delete this?")) {
      return;
    }
    try {
      await api.delete(url);
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <main className="master-settings">
      <Toast ref={toast} />
      <h1>Dynamic Master Tables</h1>
      <p className="master-description">Dynamic Lookup Management </p>

      <div className="master-settings-grid">
        <Can I={ACTIONS.READ} a={SUBJECTS.LOCATIONS}>
          <section className="master-card">
            <h2>1. Locations</h2>
            <Can I={ACTIONS.CREATE} a={SUBJECTS.LOCATIONS}>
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
                  <Can I={ACTIONS.UPDATE} a={SUBJECTS.LOCATIONS}>
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() => editLocation(location)}
                    />
                  </Can>
                  <Can I={ACTIONS.DELETE} a={SUBJECTS.LOCATIONS}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `/location/${location.location_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={SUBJECTS.ACCOMMODATION_TYPES}>
          <section className="master-card">
            <h2>2. Property Types</h2>
            <Can I={ACTIONS.CREATE} a={SUBJECTS.ACCOMMODATION_TYPES}>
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
                    addName(
                      "/accommodationtype",
                      propertyType,
                    )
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
                  <Can I={ACTIONS.UPDATE} a={SUBJECTS.ACCOMMODATION_TYPES}>
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `/accommodationtype/${type.accommodation_type_id}`,
                          type.name,
                        )
                      }
                    />
                  </Can>
                  <Can I={ACTIONS.DELETE} a={SUBJECTS.ACCOMMODATION_TYPES}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `/accommodationtype/${type.accommodation_type_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={SUBJECTS.ROOM_TYPES}>
          <section className="master-card">
            <h2>3. Room Categories</h2>
            <Can I={ACTIONS.CREATE} a={SUBJECTS.ROOM_TYPES}>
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
                  onClick={() =>
                    addName("/roomtype", roomCategory)
                  }
                >
                  Add
                </Button>
              </div>
            </Can>
            <div className="master-values">
              {roomCategories.map((room) => (
                <span className="master-chip" key={room.room_type_id}>
                  {room.name}
                  <Can I={ACTIONS.UPDATE} a={SUBJECTS.ROOM_TYPES}>
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `/roomtype/${room.room_type_id}`,
                          room.name,
                        )
                      }
                    />
                  </Can>
                  <Can I={ACTIONS.DELETE} a={SUBJECTS.ROOM_TYPES}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `/roomtype/${room.room_type_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={SUBJECTS.BOOKING_STATUSES}>
          <section className="master-card">
            <h2>4. Booking Status</h2>
            <Can I={ACTIONS.CREATE} a={SUBJECTS.BOOKING_STATUSES}>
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
                    addName(
                      "/bookingstatus",
                      bookingStatus,
                    )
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
                  <Can I={ACTIONS.UPDATE} a={SUBJECTS.BOOKING_STATUSES}>
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `/bookingstatus/${status.status_id}`,
                          status.name,
                        )
                      }
                    />
                  </Can>
                  <Can I={ACTIONS.DELETE} a={SUBJECTS.BOOKING_STATUSES}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `/bookingstatus/${status.status_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I={ACTIONS.READ} a={SUBJECTS.PAYMENT_METHODS}>
          <section className="master-card">
            <h2>5. Payment Methods</h2>
            <Can I={ACTIONS.CREATE} a={SUBJECTS.PAYMENT_METHODS}>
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
                    addName(
                      "/payment-methods",
                      paymentMethod,
                    )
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
                  <Can I={ACTIONS.UPDATE} a={SUBJECTS.PAYMENT_METHODS}>
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `/payment-methods/${method.payment_method_id}`,
                          method.name,
                        )
                      }
                    />
                  </Can>
                  <Can I={ACTIONS.DELETE} a={SUBJECTS.PAYMENT_METHODS}>
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `/payment-methods/${method.payment_method_id}`,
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
