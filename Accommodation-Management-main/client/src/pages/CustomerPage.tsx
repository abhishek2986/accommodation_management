"use client";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import "./App.css";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Can } from "@casl/react";

const CustomerPage = () => {
  const [addcustomer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [editcustomer, setEditCustomer] = useState<any>(null);
  const [customerdata, setCustomerdata] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [historydata, setHistorydata] = useState<any[]>([]);

  const handlecustomersdata = async () => {
    try {
      const response = await axios.get("http://localhost:4000/customer");
      setCustomerdata(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleaddcustomers = async () => {
    try {
      await axios.post("http://localhost:4000/customer", addcustomer);
      setCustomer({ name: "", email: "", phone: "" });
      handlecustomersdata();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleeditcustomers = async () => {
    try {
      await axios.patch(
        `http://localhost:4000/customer/${editcustomer.customer_id}`,
        {
          name: editcustomer.name,
          email: editcustomer.email,
          phone: editcustomer.phone,
        },
      );
      setEditCustomer(null);
      handlecustomersdata();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleDeletebtn = async (id: number) => {
    try {
      await axios.delete(`http://localhost:4000/customer/${id}`);
      handlecustomersdata();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleHistorybtn = async (id: number) => {
    setHistorydata([]);
    try {
      const response = await axios.get(
        `http://localhost:4000/customer/${id}/bookings`,
      );
      setHistorydata(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleInputchange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setCustomer((prev) => ({ ...prev, [id]: value }));
  };

  const handleEditbtn = (customer: any) => {
    setEditCustomer({
      customer_id: customer.customer_id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
    });
  };

  useEffect(() => {
    handlecustomersdata();
  }, []);

  const filteredcustomers = customerdata.filter((curr: any) =>
    (curr.name + " " + curr.email + " " + curr.phone)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <>
      <div className="flex justify-center">
        <Can I="Create" a="Customers">
          <Dialog.Root>
            <Dialog.Trigger as={Button} className="add_users_btn">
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
                          value={addcustomer.name}
                          onChange={handleInputchange}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="email">Enter the Email</Label>
                        <InputText
                          style={{ width: "100%" }}
                          id="email"
                          value={addcustomer.email}
                          onChange={handleInputchange}
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="phone">Enter the PhoneNumber</Label>
                        <InputText
                          style={{ width: "100%" }}
                          id="phone"
                          value={addcustomer.phone}
                          onChange={handleInputchange}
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
                    >
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close as={Button} onClick={handleaddcustomers}>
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
            {filteredcustomers.length === 0 && (
              <tr>
                <td colSpan={4}>No customers found.</td>
              </tr>
            )}
            {filteredcustomers.map((curr: any) => (
              <tr key={curr.customer_id}>
                <td className="userpagetext">{curr.name}</td>
                <td className="userpagetext">{curr.email}</td>
                <td className="userpagetext">{curr.phone}</td>

                <td>
                  <span className="flex justify-center gap-2 btn_space">
                    <Dialog.Root>
                      <Dialog.Trigger
                        className="link-button"
                        onClick={() => handleHistorybtn(curr.customer_id)}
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
                              {historydata.length === 0 ? (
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
                                    {historydata.map((booking: any) => (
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

                    <Can I="Update" a="Customers">
                      <Dialog.Root>
                        <Dialog.Trigger
                          className="btn"
                          onClick={() => handleEditbtn(curr)}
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
                                      value={editcustomer?.name || ""}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditCustomer({
                                          ...editcustomer,
                                          name: e.target.value,
                                        })
                                      }
                                    />
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="edit-email">Email</Label>
                                    <InputText
                                      style={{ width: "100%" }}
                                      id="edit-email"
                                      value={editcustomer?.email || ""}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditCustomer({
                                          ...editcustomer,
                                          email: e.target.value,
                                        })
                                      }
                                    />
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    <Label htmlFor="edit-phone">Phone</Label>
                                    <InputText
                                      style={{ width: "100%" }}
                                      id="edit-phone"
                                      value={editcustomer?.phone || ""}
                                      onChange={(
                                        e: React.ChangeEvent<HTMLInputElement>,
                                      ) =>
                                        setEditCustomer({
                                          ...editcustomer,
                                          phone: e.target.value,
                                        })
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
                                  onClick={handleeditcustomers}
                                >
                                  Save
                                </Dialog.Close>
                              </Dialog.Footer>
                            </Dialog.Popup>
                          </Dialog.Positioner>
                        </Dialog.Portal>
                      </Dialog.Root>
                    </Can>

                    <Can I="Delete" a="Customers">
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
                                      handleDeletebtn(Number(curr.customer_id))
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
