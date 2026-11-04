import { useEffect, useState } from "react";
import axios from "axios";
import { Can } from "@casl/react";
import { Button } from "@primereact/ui/button";
import { InputText } from "@primereact/ui/inputtext";
import "./MasterSetting.css";

function MasterSetting() {
  const [locations, setLocations] = useState<any[]>([]);
  const [propertyTypes, setPropertyTypes] = useState<any[]>([]);
  const [roomCategories, setRoomCategories] = useState<any[]>([]);
  const [bookingStatuses, setBookingStatuses] = useState<any[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [roomCategory, setRoomCategory] = useState("");
  const [bookingStatus, setBookingStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  const showError = (error: any) => {
    if (axios.isAxiosError(error)) {
      alert(error.response?.data.message);
    }
  };

  const loadData = () => {
    axios
      .get("http://localhost:4000/location")
      .then((response) => setLocations(response.data))
      .catch((error) => console.error("Could not load locations", error));

    axios
      .get("http://localhost:4000/accommodationtype")
      .then((response) => setPropertyTypes(response.data))
      .catch((error) => console.error("Could not load property types", error));

    axios
      .get("http://localhost:4000/roomtype")
      .then((response) => setRoomCategories(response.data))
      .catch((error) => console.error("Could not load room categories", error));

    axios
      .get("http://localhost:4000/bookingstatus")
      .then((response) => setBookingStatuses(response.data))
      .catch((error) => console.error("Could not load booking status", error));

    axios
      .get("http://localhost:4000/payment-methods")
      .then((response) => setPaymentMethods(response.data))
      .catch((error) => console.error("Could not load payment methods", error));
  };

  useEffect(() => {
    loadData();
  }, []);

  const addLocation = async () => {
    if (city.trim() === "" || state.trim() === "") {
      return;
    }
    try {
      await axios.post("http://localhost:4000/location", {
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
      return;
    }
    try {
      await axios.post(url, { name: name.trim() });
      setPropertyType("");
      setRoomCategory("");
      setBookingStatus("");
      setPaymentMethod("");
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  const editLocation = async (location: any) => {
    const newCity = prompt("Enter city", location.city);
    const newState = prompt("Enter state", location.state);
    if (!newCity || !newState) {
      return;
    }
    try {
      await axios.patch(
        `http://localhost:4000/location/${location.location_id}`,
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
      await axios.patch(url, { name: newName.trim() });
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
      await axios.delete(url);
      loadData();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <main className="master-settings">
      <h1>Dynamic Master Tables</h1>
      <p className="master-description">Dynamic Lookup Management </p>

      <div className="master-settings-grid">
        <Can I="Read" a="Locations">
          <section className="master-card">
            <h2>1. Locations (location)</h2>
            <Can I="Create" a="Locations">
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
                  <Can I="Update" a="Locations">
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() => editLocation(location)}
                    />
                  </Can>
                  <Can I="Delete" a="Locations">
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `http://localhost:4000/location/${location.location_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I="Read" a="Accommodation Types">
          <section className="master-card">
            <h2>2. Property Types (accommodation_types)</h2>
            <Can I="Create" a="Accommodation Types">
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
                      "http://localhost:4000/accommodationtype",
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
                  <Can I="Update" a="Accommodation Types">
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `http://localhost:4000/accommodationtype/${type.accommodation_type_id}`,
                          type.name,
                        )
                      }
                    />
                  </Can>
                  <Can I="Delete" a="Accommodation Types">
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `http://localhost:4000/accommodationtype/${type.accommodation_type_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I="Read" a="Room Types">
          <section className="master-card">
            <h2>3. Room Categories (room_types)</h2>
            <Can I="Create" a="Room Types">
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
                    addName("http://localhost:4000/roomtype", roomCategory)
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
                  <Can I="Update" a="Room Types">
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `http://localhost:4000/roomtype/${room.room_type_id}`,
                          room.name,
                        )
                      }
                    />
                  </Can>
                  <Can I="Delete" a="Room Types">
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `http://localhost:4000/roomtype/${room.room_type_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I="Read" a="Booking Statuses">
          <section className="master-card">
            <h2>4. Booking Status (booking_status)</h2>
            <Can I="Create" a="Booking Statuses">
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
                      "http://localhost:4000/bookingstatus",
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
                  <Can I="Update" a="Booking Statuses">
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `http://localhost:4000/bookingstatus/${status.status_id}`,
                          status.name,
                        )
                      }
                    />
                  </Can>
                  <Can I="Delete" a="Booking Statuses">
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `http://localhost:4000/bookingstatus/${status.status_id}`,
                        )
                      }
                    />
                  </Can>
                </span>
              ))}
            </div>
          </section>
        </Can>

        <Can I="Read" a="Payment Methods">
          <section className="master-card">
            <h2>5. Payment Methods (payment_methods)</h2>
            <Can I="Create" a="Payment Methods">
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
                      "http://localhost:4000/payment-methods",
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
                  <Can I="Update" a="Payment Methods">
                    <img
                      src="edit.svg"
                      alt=""
                      width="14"
                      height="14"
                      onClick={() =>
                        editName(
                          `http://localhost:4000/payment-methods/${method.payment_method_id}`,
                          method.name,
                        )
                      }
                    />
                  </Can>
                  <Can I="Delete" a="Payment Methods">
                    <img
                      src="delete.svg"
                      alt=""
                      width="16"
                      height="16"
                      onClick={() =>
                        deleteItem(
                          `http://localhost:4000/payment-methods/${method.payment_method_id}`,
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

export default MasterSetting;
