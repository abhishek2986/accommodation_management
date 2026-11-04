"use client";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import "./App.css";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Can } from "@casl/react";

const Companypage = () => {
  const [addcompany, setCompany] = useState({
    name: "",
    address: "",
    industry: "",
  });
  const [editcompany, setEditcompany] = useState<any>(null);
  const [companydata, setCompanydata] = useState<company[]>([]);

  interface company {
    company_id: number;
    name: string;
    address: string;
    industry: string;
  }

  const handleaddcompanies = async () => {
    try {
      await axios.post("http://localhost:4000/company", {
        ...addcompany,
      });
      setCompany({ name: "", address: "", industry: "" });
      window.location.reload();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleeditcompanies = async () => {
    try {
      await axios.patch(
        `http://localhost:4000/company/${editcompany.company_id}`,
        {
          name: editcompany.name,
          address: editcompany.address,
          industry: editcompany.industry,
        },
      );
      setEditcompany(null);
      handlecompaniesdata();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleInputchange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setCompany((prev) => ({ ...prev, [id]: value }));
  };

  const handlecompaniesdata = async () => {
    try {
      const response = await axios.get("http://localhost:4000/company");
      setCompanydata(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeletebtn = async (id: number) => {
    try {
      await axios.delete(`http://localhost:4000/company/${id}`);
      window.location.reload();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleEditbtn = (company: company) => {
    setEditcompany(company);
  };

  const handle_editInputchange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setEditcompany((prev: company) => ({ ...prev, [id]: value }));
  };

  useEffect(() => {
    handlecompaniesdata();
  }, []);
  return (
    <>
      <div className="flex justify-center">
        <Can I="Create" a="Companies">
          <Dialog.Root>
            <Dialog.Trigger as={Button} className="add_users_btn">
              Add Company
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop />
              <Dialog.Positioner>
                <Dialog.Popup style={{ width: "24rem" }}>
                  <Dialog.Header>
                    <Dialog.Title>Add Company</Dialog.Title>
                  </Dialog.Header>
                  <Dialog.Content>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="name">Enter the Company Name</Label>
                        <InputText
                          style={{ width: 300 }}
                          id="name"
                          data-autofocus
                          pt-root-onChange={handleInputchange}
                        />
                      </div>
                      <br />

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="address">Enter the Address</Label>
                        <InputText
                          style={{ width: 300 }}
                          id="address"
                          pt-root-onChange={handleInputchange}
                        />
                      </div>
                      <br />
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="industry">Enter the Industry</Label>
                        <InputText
                          style={{ width: 300 }}
                          id="industry"
                          pt-root-onChange={handleInputchange}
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
                    <Dialog.Close as={Button} onClick={handleaddcompanies}>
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
      <br />
      <br />
      <br />
      <div>
        <ul>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "#fff",
            }}
          >
            <thead>
              <tr>
                <th>CompanyName</th>
                <th>Address</th>
                <th>Industry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {companydata.map((curr: company) => (
                <tr key={curr.company_id}>
                  <td className="userpagetext">{curr.name}</td>
                  <td className="userpagetext">{curr.address}</td>
                  <td className="userpagetext">{curr.industry}</td>
                  <td>
                    <span className="flex justify-center gap-2 btn_space">
                      <Can I="Update" a="Companies">
                        <Dialog.Root>
                          <Dialog.Trigger
                            className="btn"
                            onClick={() => handleEditbtn(curr)}
                          >
                            <img
                              src="edit.svg"
                              height="14px"
                              width="20px"
                              alt="Logo"
                            />
                          </Dialog.Trigger>
                          <Dialog.Portal>
                            <Dialog.Backdrop />
                            <Dialog.Positioner>
                              <Dialog.Popup style={{ width: "24rem" }}>
                                <Dialog.Header>
                                  <Dialog.Title>Add Company</Dialog.Title>
                                </Dialog.Header>
                                <Dialog.Content>
                                  <div className="flex flex-col gap-4">
                                    <div className="flex flex-col gap-1.5">
                                      <Label htmlFor="name">
                                        Enter the Company Name
                                      </Label>
                                      <InputText
                                        style={{ width: 300 }}
                                        id="name"
                                        data-autofocus
                                        pt-root-onChange={
                                          handle_editInputchange
                                        }
                                        defaultValue={curr.name}
                                      />
                                    </div>
                                    <br />

                                    <div className="flex flex-col gap-1.5">
                                      <Label htmlFor="address">
                                        Enter the Address
                                      </Label>
                                      <InputText
                                        style={{ width: 300 }}
                                        id="address"
                                        pt-root-onChange={
                                          handle_editInputchange
                                        }
                                        defaultValue={curr.address}
                                      />
                                    </div>
                                    <br />
                                    <div className="flex flex-col gap-1.5">
                                      <Label htmlFor="industry">
                                        Enter the Industry
                                      </Label>
                                      <InputText
                                        style={{ width: 300 }}
                                        id="industry"
                                        pt-root-onChange={
                                          handle_editInputchange
                                        }
                                        defaultValue={curr.industry}
                                      />
                                    </div>
                                    <br />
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
                                    onClick={handleeditcompanies}
                                  >
                                    Save
                                  </Dialog.Close>
                                </Dialog.Footer>
                              </Dialog.Popup>
                            </Dialog.Positioner>
                          </Dialog.Portal>
                        </Dialog.Root>
                      </Can>
                      <Can I="Delete" a="Companies">
                        <div className="flex justify-center">
                          <Dialog.Root>
                            <Dialog.Trigger>
                              <img src="delete.svg" height="27px" alt="Logo" />
                            </Dialog.Trigger>
                            <Dialog.Portal>
                              <Dialog.Backdrop />
                              <Dialog.Positioner>
                                <Dialog.Popup style={{ width: "26rem" }}>
                                  <Dialog.Header>
                                    <Dialog.Title>
                                      Are you sure to delete the Company ?
                                    </Dialog.Title>
                                  </Dialog.Header>
                                  <Dialog.Content>
                                    <div className="flex flex-col gap-4">
                                      <p className="text-surface-500 dark:text-surface-400 text-sm mt-0 mb-0">
                                        This action cannot be undone. Company
                                        will be permanently removed.
                                      </p>
                                      <br />
                                      <div className="flex justify-end gap-2 conf_del_btn_space">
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
                                            handleDeletebtn(
                                              Number(curr.company_id),
                                            )
                                          }
                                        >
                                          Delete
                                        </Dialog.Close>
                                      </div>
                                    </div>
                                  </Dialog.Content>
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
        </ul>
      </div>
    </>
  );
};

export default Companypage;
