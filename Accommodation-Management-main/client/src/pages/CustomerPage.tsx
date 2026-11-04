"use client";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import "../styles/App.css";
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { api } from "../lib/api";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import { Toast } from "primereact/toast";
import type { Booking } from "../types/booking";
import type { Customer } from "../types/customer";

const CustomerPage = () => {
  const toast = useRef<Toast>(null);
  const [newCustomer, setNewCustomer] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [bookingHistory, setBookingHistory] = useState<Booking[]>([]);

  const fetchCustomers = async () => {
    try {
      const response = await api.get("/customer");
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddCustomer = async () => {
    try {
      await api.post("/customer", newCustomer);
      resetNewCustomer();
      fetchCustomers();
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

  const handleEditCustomer = async () => {
    if (!editCustomer) return;
    try {
      await api.patch(
        `/customer/${editCustomer.customer_id}`,
        {
          name: editCustomer.name,
          email: editCustomer.email,
          phone: editCustomer.phone,
        },
      );
      setEditCustomer(null);
      fetchCustomers();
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

  const handleDeleteCustomer = async (id: number) => {
    try {
      await api.delete(`/customer/${id}`);
      fetchCustomers();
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

  const handleHistoryClick = async (id: number) => {
    setBookingHistory([]);
    try {
      const response = await api.get(
        `/customer/${id}/bookings`,
      );
      setBookingHistory(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewCustomer((prev) => ({ ...prev, [id]: value }));
  };

  const resetNewCustomer = () => {
    setNewCustomer({ name: "", email: "", phone: "" });
  };

  const handleEditClick = (customer: Customer) => {
    setEditCustomer({
      customer_id: customer.customer_id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
    });
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filteredCustomers = customers.filter((curr) =>
    (curr.name + " " + curr.email + " " + curr.phone)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <Toast ref={toast} />
      <div className="flex justify-center">
        <Can I={ACTIONS.CREATE} a={SUBJECTS.CUSTOMERS}>
          <Dialog.Root>
            <Dialog.Trigger
              as={Button}
              className="add_users_btn"
              onClick={resetNewCustomer}
            >
              Add Customers
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop />
              <Dialog.Positioner>
                <Dialog.Popup style={{ width: "26rem" }}>
                  <Dialog.Header>
                    <Dialog.Title>Add Customers</Dialog.Title>
                  </Dialog.Header>
                  <Dialog.Content>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="name">Enter the Name</Label>
                        <InputText
                          style={{ width: "100%" }}
                          id="name"
                          value={newCustomer.name}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="email">Enter the Email</Label>
                        <InputText
                          style={{ width: "100%" }}
                          id="email"
                          value={newCustomer.email}
                          onChange={handleInputChange}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="phone">Enter the PhoneNumber</Label>
                        <InputText
                          style={{ width: "100%" }}
                          id="phone"
                          value={newCustomer.phone}
                          onChange={handleInputChange}
                        />
                      </div>
                      <p className="small-text">
                        If this email already exists in another company, the
                        same customer is added to this company.
                      </p>
                    </div>
                  </Dialog.Content>
                  <Dialog.Footer>
                    <Dialog.Close
                      as={Button}
                      severity="secondary"
                      variant="outlined"
                      onClick={resetNewCustomer}
                    >
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close as={Button} onClick={handleAddCustomer}>
                      Save
                    </Dialog.Close>
                  </Dialog.Footer>
                </Dialog.Popup>
              </Dialog.Positioner>
            </Dialog.Portal>
          </Dialog.Root>
        </Can>
      </div>

      <br />
      <input
        className="search-input"
        placeholder="Search customer"
        value={search}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setSearch(e.target.value)
        }
      />
      <br />

      <div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#fff",
          }}
        >
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.length === 0 && (
              <tr>
                <td colSpan={4}>No customers found.</td>
              </tr>
            )}
            {filteredCustomers.map((curr) => (
              <tr key={curr.customer_id}>
                <td className="userpagetext">{curr.name}</td>
                <td className="userpagetext">{curr.email}</td>
                <td className="userpagetext">{curr.phone}</td>

                <td>
                  <span className="flex justify-center gap-2 btn_space">
                    <Dialog.Root>
                      <Dialog.Trigger
                        className="link-button"
                        onClick={() => handleHistoryClick(curr.customer_id)}
                      >
                        History
                      </Dialog.Trigger>
                      <Dialog.Portal>
                        <Dialog.Backdrop />
                        <Dialog.Positioner>
                          <Dialog.Popup style={{ width: "40rem" }}>
                            <Dialog.Header>
                              <Dialog.Title>
                                Booking History - {curr.name}
                              </Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Content>
                              {bookingHistory.length === 0 ? (
                                <p>No bookings for this customer.</p>
                              ) : (
                                <table className="user-table">
                                  <thead>
                                    <tr>
                                      <th>Accommodation</th>
                                      <th>Check In</th>
                                      <th>Check Out</th>
                                      <th>Status</th>
                                      <th>Amount</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {bookingHistory.map((booking) => (
                                      <tr key={booking.booking_id}>
                                        <td>{booking.accommodation?.name}</td>
                                        <td>{booking.check_in}</td>
                                        <td>{booking.check_out}</td>
                                        <td>{booking.status?.name}</td>
                                        <td>₹{booking.total_price}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </Dialog.Content>
                            <Dialog.Footer>
                              <Dialog.Close as={Button} severity="secondary">
                                Close
                              </Dialog.Close>
                            </Dialog.Footer>
                          </Dialog.Popup>
                        </Dialog.Positioner>
                      </Dialog.Portal>
                    </Dialog.Root>

                    <Can I={ACTIONS.UPDATE} a={SUBJECTS.CUSTOMERS}>
                      <Dialog.Root>
                        <Dialog.Trigger
                          className="btn"
                          onClick={() => handleEditClick(curr)}
                        >
                          <img
                            src="edit.svg"
                            height="19px"
                            width="20px"
                            alt="Edit"
                          />
                        </Dialog.Trigger>
                        <Dialog.Portal>
                          <Dialog.Backdrop />
                          <Dialog.Positioner>
                            <Dialog.Popup style={{ width: "26rem" }}>
                              <Dialog.Header>
                                <Dialog.Title>Edit Customer</Dialog.Title>
                              </Dialog.Header>
                              <Dialog.Content>
                                <div className="flex flex-col gap-4">
                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="edit-name">Name</Label>
                                    <InputText
                                      style={{ width: "100%" }}
                                      id="edit-name"
                                      value={editCustomer?.name || ""}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditCustomer(
                                          (prev) =>
                                            prev && {
                                              ...prev,
                                              name: e.target.value,
                                            },
                                        )
                                      }
                                    />
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="edit-email">Email</Label>
                                    <InputText
                                      style={{ width: "100%" }}
                                      id="edit-email"
                                      value={editCustomer?.email || ""}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditCustomer(
                                          (prev) =>
                                            prev && {
                                              ...prev,
                                              email: e.target.value,
                                            },
                                        )
                                      }
                                    />
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="edit-phone">Phone</Label>
                                    <InputText
                                      style={{ width: "100%" }}
                                      id="edit-phone"
                                      value={editCustomer?.phone || ""}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditCustomer(
                                          (prev) =>
                                            prev && {
                                              ...prev,
                                              phone: e.target.value,
                                            },
                                        )
                                      }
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
                                  onClick={handleEditCustomer}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </Can>

                    <Can I={ACTIONS.DELETE} a={SUBJECTS.CUSTOMERS}>
                      <div className="flex justify-center">
                        <Dialog.Root>
                          <Dialog.Trigger>
                            <img
                              src="delete.svg"
                              height="27px"
                              alt="Delete"
                              style={{ cursor: "pointer" }}
                            />
                          </Dialog.Trigger>
                          <Dialog.Portal>
                            <Dialog.Backdrop />
                            <Dialog.Positioner>
                              <Dialog.Popup style={{ width: "26rem" }}>
                                <Dialog.Header>
                                  <Dialog.Title>
                                    Are you sure to delete the Customer?
                                  </Dialog.Title>
                                </Dialog.Header>
                                <Dialog.Content>
                                  <p>
                                    This customer will be removed from this
                                    company.
                                  </p>
                                </Dialog.Content>
                                <Dialog.Footer>
                                  <Dialog.Close
                                    as={Button}
                                    severity="secondary"
                                  >
                                    Cancel
                                  </Dialog.Close>
                                  <Dialog.Close
                                    as={Button}
                                    severity="danger"
                                    onClick={() =>
                                      handleDeleteCustomer(
                                        Number(curr.customer_id),
                                      )
                                    }
                                  >
                                    Delete
                                  </Dialog.Close>
                                </Dialog.Footer>
                              </Dialog.Popup>
                            </Dialog.Positioner>
                          </Dialog.Portal>
                        </Dialog.Root>
                      </div>
                    </Can>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default CustomerPage;
