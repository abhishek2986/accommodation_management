import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import axios from "axios";
import { api } from "../lib/api";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select";
import { ChevronDown } from "@primeicons/react/chevron-down";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import type {
  Accommodation,
  AccommodationLocation,
  AccommodationType,
} from "../types/accommodation";
import "../styles/App.css";
import { Toast } from "primereact/toast";

function AccommodationPage() {
  const toast = useRef<Toast>(null);
  const [accommodationData, setAccommodationData] = useState<Accommodation[]>(
    [],
  );
  const [locationData, setLocationData] = useState<AccommodationLocation[]>([]);
  const [accommodationTypeData, setAccommodationTypeData] = useState<
    AccommodationType[]
  >([]);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [locationId, setLocationId] = useState("");
  const [typeId, setTypeId] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const fetchAccommodations = async () => {
    try {
      const response = await api.get("/accommodation");
      setAccommodationData(response.data);
    } catch (error) {
      console.error("Could not load accommodations", error);
    }
  };

  useEffect(() => {
    api
      .get("/accommodation")
      .then((response) => setAccommodationData(response.data))
      .catch((error) => console.error("Could not load accommodations", error));

    api
      .get("/location")
      .then((response) => setLocationData(response.data))
      .catch((error) => console.error("Could not load locations", error));

    api
      .get("/accommodationtype")
      .then((response) => setAccommodationTypeData(response.data))
      .catch((error) =>
        console.error("Could not load accommodation types", error),
      );
  }, []);

  const handleClearForm = () => {
    setName("");
    setAddress("");
    setLocationId("");
    setTypeId("");
    setEditId(null);
  };

  const handleSaveAccommodation = async () => {
    if (name.trim() === "" || address.trim() === "" || !locationId || !typeId) {
      toast.current?.show({
        severity: "warn",
        summary: "Info",
        detail: "All fields are required",
        life: 3000,
      });
      return;
    }

    const accommodation = {
      name: name.trim(),
      address: address.trim(),
      location_id: Number(locationId),
      accommodation_type_id: Number(typeId),
    };

    try {
      if (editId === null) {
        await api.post("/accommodation", accommodation);
      } else {
        await api.patch(
          `/accommodation/${editId}`,
          accommodation,
        );
      }

      handleClearForm();
      setDialogOpen(false);
      fetchAccommodations();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response?.data.message,
          life: 3000,
        });
      }
    }
  };

  const handleEditAccommodation = (accommodation: Accommodation) => {
    setName(accommodation.name);
    setAddress(accommodation.address);
    setLocationId(String(accommodation.location_id));
    setTypeId(String(accommodation.accommodation_type_id));
    setEditId(accommodation.accommodation_id);
    setDialogOpen(true);
  };

  const handleDeleteAccommodation = async () => {
    if (deleteId === null) {
      return;
    }

    try {
      await api.delete(`/accommodation/${deleteId}`);
      setDeleteDialogOpen(false);
      setDeleteId(null);
      fetchAccommodations();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response?.data.message,
          life: 3000,
        });
      }
    }
  };

  return (
    <main className="user-page">
      <Toast ref={toast} />
      <header className="user-page-header">
        <h1>Accommodations</h1>
        <Dialog.Root
          open={dialogOpen}
          onOpenChange={(event: { value?: boolean }) => {
            if (event.value !== undefined) {
              setDialogOpen(event.value);
            }
          }}
        >
          <Can I={ACTIONS.CREATE} a={SUBJECTS.ACCOMMODATIONS}>
            <Dialog.Trigger as={Button} onClick={handleClearForm}>
              Add Accommodation
            </Dialog.Trigger>
          </Can>

          <Dialog.Portal>
            <Dialog.Backdrop />
            <Dialog.Positioner>
              <Dialog.Popup className="user-modal">
                <Dialog.Header>
                  <Dialog.Title>
                    {editId === null
                      ? "Add Accommodation"
                      : "Edit Accommodation"}
                  </Dialog.Title>
                </Dialog.Header>
                <Dialog.Content>
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="accommodation-name">Name</Label>
                      <InputText
                        id="accommodation-name"
                        placeholder="Accommodation name"
                        value={name}
                        onChange={(event: ChangeEvent<HTMLInputElement>) =>
                          setName(event.target.value)
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="accommodation-address">Address</Label>
                      <InputText
                        id="accommodation-address"
                        placeholder="Address"
                        value={address}
                        onChange={(event: ChangeEvent<HTMLInputElement>) =>
                          setAddress(event.target.value)
                        }
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="accommodation-location">Location</Label>
                      <Select.Root
                        value={locationId}
                        onValueChange={(event: SelectValueChangeEvent) =>
                          setLocationId(String(event.value))
                        }
                        options={locationData.map((location) => ({
                          label: `${location.city}, ${location.state}`,
                          value: String(location.location_id),
                        }))}
                        optionLabel="label"
                        optionValue="value"
                      >
                        <Select.Trigger>
                          <Select.Value placeholder="Select location" />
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
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="accommodation-type">Property Type</Label>
                      <Select.Root
                        value={typeId}
                        onValueChange={(event: SelectValueChangeEvent) =>
                          setTypeId(String(event.value))
                        }
                        options={accommodationTypeData.map((type) => ({
                          label: type.name,
                          value: String(type.accommodation_type_id),
                        }))}
                        optionLabel="label"
                        optionValue="value"
                      >
                        <Select.Trigger>
                          <Select.Value placeholder="Select property type" />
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
                    </div>
                  </div>
                </Dialog.Content>
                <Dialog.Footer className="conf_del_btn_space">
                  <Dialog.Close
                    as={Button}
                    severity="secondary"
                    variant="outlined"
                    onClick={handleClearForm}
                  >
                    Cancel
                  </Dialog.Close>
                  <Button onClick={handleSaveAccommodation}>
                    {editId === null ? "Add" : "Save"}
                  </Button>
                </Dialog.Footer>
              </Dialog.Popup>
            </Dialog.Positioner>
          </Dialog.Portal>
        </Dialog.Root>
      </header>

      <div className="user-table-wrap">
        <table className="user-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Address</th>
              <th>Location</th>
              <th>Property Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {accommodationData.length === 0 ? (
              <tr>
                <td colSpan={5} className="userpagetext">
                  No accommodations found.
                </td>
              </tr>
            ) : (
              accommodationData.map((accommodation) => (
                <tr key={accommodation.accommodation_id}>
                  <td>{accommodation.name}</td>
                  <td>{accommodation.address}</td>
                  <td>
                    {accommodation.location
                      ? `${accommodation.location.city}, ${accommodation.location.state}`
                      : ""}
                  </td>
                  <td>{accommodation.type?.name || ""}</td>
                  <td>
                    <div className="btn_space">
                      <Can I={ACTIONS.UPDATE} a={SUBJECTS.ACCOMMODATIONS}>
                        <img
                          src="edit.svg"
                          alt=""
                          width="16"
                          height="16"
                          onClick={() => handleEditAccommodation(accommodation)}
                        />
                      </Can>

                      <Can I={ACTIONS.DELETE} a={SUBJECTS.ACCOMMODATIONS}>
                        <img
                          src="delete.svg"
                          alt=""
                          width="16"
                          height="16"
                          onClick={() => {
                            setDeleteId(accommodation.accommodation_id);
                            setDeleteDialogOpen(true);
                          }}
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
        open={deleteDialogOpen}
        onOpenChange={(event: { value?: boolean }) => {
          if (event.value !== undefined) {
            setDeleteDialogOpen(event.value);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop />
          <Dialog.Positioner>
            <Dialog.Popup className="user-modal">
              <Dialog.Header>
                <Dialog.Title>Delete Accommodation?</Dialog.Title>
              </Dialog.Header>
              <Dialog.Content>
                <p>
                  This action cannot be undone. This accommodation will be
                  permanently removed.
                </p>
              </Dialog.Content>
              <Dialog.Footer className="conf_del_btn_space">
                <Dialog.Close
                  as={Button}
                  severity="secondary"
                  variant="outlined"
                  onClick={() => setDeleteId(null)}
                >
                  Cancel
                </Dialog.Close>
                <Button severity="danger" onClick={handleDeleteAccommodation}>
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

export default AccommodationPage;
