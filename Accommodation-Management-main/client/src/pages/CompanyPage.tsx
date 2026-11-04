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
import type { Company } from "../types/company";

const CompanyPage = () => {
  const toast = useRef<Toast>(null);
  const [newCompany, setNewCompany] = useState({
    name: "",
    address: "",
    industry: "",
  });
  const [editCompany, setEditCompany] = useState<Company | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);

  const handleAddCompany = async () => {
    try {
      await api.post("/company", {
        ...newCompany,
      });
      setNewCompany({ name: "", address: "", industry: "" });
      window.location.reload();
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

  const handleEditCompany = async () => {
    if (!editCompany) return;
    try {
      await api.patch(
        `/company/${editCompany.company_id}`,
        {
          name: editCompany.name,
          address: editCompany.address,
          industry: editCompany.industry,
        },
      );
      setEditCompany(null);
      fetchCompanies();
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setNewCompany((prev) => ({ ...prev, [id]: value }));
  };

  const fetchCompanies = async () => {
    try {
      const response = await api.get("/company");
      setCompanies(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteCompany = async (id: number) => {
    try {
      await api.delete(`/company/${id}`);
      window.location.reload();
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

  const handleEditClick = (company: Company) => {
    setEditCompany(company);
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setEditCompany((prev) => prev && { ...prev, [id]: value });
  };

  useEffect(() => {
    fetchCompanies();
  }, []);
  return (
    <>
      <Toast ref={toast} />
      <div className="flex justify-center">
        <Can I={ACTIONS.CREATE} a={SUBJECTS.COMPANIES}>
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
                          pt-root-onChange={handleInputChange}
                        />
                      </div>
                      <br />

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="address">Enter the Address</Label>
                        <InputText
                          style={{ width: 300 }}
                          id="address"
                          pt-root-onChange={handleInputChange}
                        />
                      </div>
                      <br />
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="industry">Enter the Industry</Label>
                        <InputText
                          style={{ width: 300 }}
                          id="industry"
                          pt-root-onChange={handleInputChange}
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
                    <Dialog.Close as={Button} onClick={handleAddCompany}>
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
              {companies.map((curr) => (
                <tr key={curr.company_id}>
                  <td className="userpagetext">{curr.name}</td>
                  <td className="userpagetext">{curr.address}</td>
                  <td className="userpagetext">{curr.industry}</td>
                  <td>
                    <span className="flex justify-center gap-2 btn_space">
                      <Can I={ACTIONS.UPDATE} a={SUBJECTS.COMPANIES}>
                        <Dialog.Root>
                          <Dialog.Trigger
                            className="btn"
                            onClick={() => handleEditClick(curr)}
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
                                        pt-root-onChange={handleEditInputChange}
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
                                        pt-root-onChange={handleEditInputChange}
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
                                        pt-root-onChange={handleEditInputChange}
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
                                    onClick={handleEditCompany}
                                  >
                                    Save
                                  </Dialog.Close>
                                </Dialog.Footer>
                              </Dialog.Popup>
                            </Dialog.Positioner>
                          </Dialog.Portal>
                        </Dialog.Root>
                      </Can>
                      <Can I={ACTIONS.DELETE} a={SUBJECTS.COMPANIES}>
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
                                            handleDeleteCompany(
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

export default CompanyPage;
