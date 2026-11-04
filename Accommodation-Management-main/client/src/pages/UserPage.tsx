"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { api } from "../lib/api";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import { ChevronDown } from "@primeicons/react/chevron-down";
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import { Toast } from "primereact/toast";
import type { Company } from "../types/company";
import type { Role } from "../types/role";
import type { EditUserForm, User } from "../types/user";
import "../styles/App.css";

const UserPage = () => {
  const toast = useRef<Toast>(null);
  const loginUser = JSON.parse(localStorage.getItem("user") || "{}");
  const activeCompanyId = localStorage.getItem("companyid");

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);

  const [addUser, setAddUser] = useState({
    name: "",
    email: "",
    password: "",
    is_super_admin: false,
  });

  const [editUser, setEditUser] = useState<EditUserForm | null>(null);

  const [companyRoles, setCompanyRoles] = useState<Record<string, string>>({});
  const [companyToAdd, setCompanyToAdd] = useState("");
  const [roleToAdd, setRoleToAdd] = useState("");

  const getRoleId = (role: Role) => role.role_id;
  const getRoleName = (role?: Role) =>
    role?.role_Name ?? role?.role_Name ?? "";
  const getUserId = (user: User) => user.user_id;

  const companyRoleOptions = roles
    .filter((role) => role.role_Name !== "Super Admin")
    .map((role) => ({
      label: getRoleName(role) || `Role #${getRoleId(role)}`,
      value: String(getRoleId(role)),
    }));

  const companyOptions = companies
    .filter((c) => {
      const companyId = String(c.company_id);
      if (!loginUser.is_super_admin && companyId !== activeCompanyId) {
        return false;
      }
      return !companyRoles[companyId];
    })
    .map((c) => ({
      label: c.name,
      value: String(c.company_id),
    }));

  const loadData = async () => {
    try {
      const [usersRes, rolesRes, companiesRes] = await Promise.all([
        api.get("/user"),
        api.get("/role"),
        api.get("/company"),
      ]);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : []);
      setRoles(Array.isArray(rolesRes.data) ? rolesRes.data : []);
      setCompanies(Array.isArray(companiesRes.data) ? companiesRes.data : []);
    } catch (error) {
      console.error("Error loading data:", error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await api.get("/user");
      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetAccessState = () => {
    setCompanyRoles({});
    setCompanyToAdd("");
    setRoleToAdd("");
  };

  const resetAddForm = () => {
    setAddUser({ name: "", email: "", password: "", is_super_admin: false });
    resetAccessState();
  };

  const handleAddUser = async () => {
    const companyAccesses = Object.entries(companyRoles)
      .filter(([, roleId]) => Boolean(roleId))
      .map(([companyId, roleId]) => ({
        company_id: Number(companyId),
        role_id: Number(roleId),
      }));

    try {
      await api.post("/user", {
        name: addUser.name.trim(),
        email: addUser.email.trim(),
        password: addUser.password,
        is_super_admin: addUser.is_super_admin,
        companyAccesses,
      });
      resetAddForm();
      await loadUsers();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response?.data.message ?? "Something went wrong",
          life: 3000,
        });
      }
    }
  };

  const handleOpenEdit = async (user: User) => {
    resetAccessState();
    setEditUser({
      ...user,
      password: "",
    });

    const userId = getUserId(user);
    if (!userId) return;

    try {
      const response = await api.get(`/user/${userId}`);
      const currentUser = response.data as User;
      setEditUser({
        ...currentUser,
        password: "",
      });
      setCompanyRoles(
        Object.fromEntries(
          (currentUser.companyLinks ?? []).map((link) => [
            String(link.company_id),
            String(link.role_id),
          ]),
        ),
      );
    } catch (error) {
      console.error("Error loading user details:", error);
    }
  };

  const handleEditUser = async () => {
    if (!editUser) return;
    const userId = getUserId(editUser);
    if (!userId) return;

    const companyAccesses = Object.entries(companyRoles)
      .filter(([, roleId]) => Boolean(roleId))
      .map(([companyId, roleId]) => ({
        company_id: Number(companyId),
        role_id: Number(roleId),
      }));

    try {
      await api.patch(`/user/${userId}`, {
        name: editUser.name.trim(),
        email: editUser.email.trim(),
        is_super_admin: editUser.is_super_admin,
        companyAccesses,
        ...(editUser.password?.trim() ? { password: editUser.password } : {}),
      });
      setEditUser(null);
      resetAccessState();
      await loadUsers();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response?.data.message ?? "Something went wrong",
          life: 3000,
        });
      }
    }
  };

  const handleDeleteUser = async (user: User) => {
    const userId = getUserId(user);
    if (!userId) return;

    try {
      await api.delete(`/user/${userId}`);
      await loadUsers();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: error.response?.data.message ?? "Something went wrong",
          life: 3000,
        });
      }
    }
  };

  const getUserRoles = (user: User) => {
    if (user.is_super_admin) return "Super Admin (all companies)";

    const companyRoleNames = (user.companyLinks ?? []).map((link) => {
      const companyName =
        link.company?.name ??
        companies.find(
          (c) => (c.company_id ?? c.company_id) === link.company_id,
        )?.name ??
        `Company #${link.company_id}`;

      const roleName =
        getRoleName(link.role) ||
        getRoleName(roles.find((r) => getRoleId(r) === link.role_id)) ||
        `Role #${link.role_id}`;

      return `${companyName} (${roleName})`;
    });

    return companyRoleNames.length ? companyRoleNames.join(", ") : "-";
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="flex justify-center">
        <Can I={ACTIONS.CREATE} a={SUBJECTS.USERS}>
          <Dialog.Root>
            <Dialog.Trigger
              as={Button}
              className="add_users_btn"
              onClick={resetAddForm}
            >
              Add User
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop />
              <Dialog.Positioner>
                <Dialog.Popup style={{ width: "26rem" }}>
                  <Dialog.Header>
                    <Dialog.Title>Add User</Dialog.Title>
                  </Dialog.Header>
                  <Dialog.Content>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="add-name">Name</Label>
                        <InputText
                          id="add-name"
                          value={addUser.name}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setAddUser({ ...addUser, name: e.target.value })
                          }
                          placeholder="Enter full name"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="add-email">Email</Label>
                        <InputText
                          id="add-email"
                          type="email"
                          value={addUser.email}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setAddUser({ ...addUser, email: e.target.value })
                          }
                          placeholder="Enter email"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="add-password">Password</Label>
                        <InputText
                          id="add-password"
                          type="password"
                          value={addUser.password}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setAddUser({ ...addUser, password: e.target.value })
                          }
                          placeholder="Minimum 8 characters"
                        />
                      </div>

                      {loginUser.is_super_admin && (
                        <label className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={addUser.is_super_admin}
                            onChange={(
                              e: React.ChangeEvent<HTMLInputElement>,
                            ) =>
                              setAddUser({
                                ...addUser,
                                is_super_admin: e.target.checked,
                              })
                            }
                          />
                          Super Admin (access to all companies)
                        </label>
                      )}

                      {companies.length > 0 && (
                        <fieldset className="user-company-access">
                          <legend>Company access</legend>
                          <div className="user-access-picker flex gap-2 mb-2">
                            <Select.Root
                              value={companyToAdd}
                              onValueChange={(e: SelectValueChangeEvent) =>
                                setCompanyToAdd(e.value as string)
                              }
                              options={companyOptions}
                              optionLabel="label"
                              optionValue="value"
                              className="w-full"
                            >
                              <Select.Trigger>
                                <Select.Value placeholder="Choose company" />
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

                            <Select.Root
                              value={roleToAdd}
                              onValueChange={(e: SelectValueChangeEvent) =>
                                setRoleToAdd(e.value as string)
                              }
                              options={companyRoleOptions}
                              optionLabel="label"
                              optionValue="value"
                              className="w-full"
                            >
                              <Select.Trigger>
                                <Select.Value placeholder="Choose role" />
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

                            <Button
                              type="button"
                              severity="secondary"
                              variant="outlined"
                              disabled={!companyToAdd || !roleToAdd}
                              onClick={() => {
                                setCompanyRoles({
                                  ...companyRoles,
                                  [companyToAdd]: roleToAdd,
                                });
                                setCompanyToAdd("");
                                setRoleToAdd("");
                              }}
                            >
                              Add
                            </Button>
                          </div>

                          <ul className="user-access-list">
                            {Object.entries(companyRoles).map(([companyId, roleId]) => {
                              const companyName =
                                companies.find(
                                  (c) => String(c.company_id) === companyId,
                                )?.name ?? `Company #${companyId}`;

                              const roleName =
                                getRoleName(
                                  roles.find(
                                    (r) => String(getRoleId(r)) === roleId,
                                  ),
                                ) || `Role #${roleId}`;

                              return (
                                <li
                                  key={companyId}
                                  className="flex justify-between items-center py-1"
                                >
                                  <span>
                                    {companyName} &mdash; {roleName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = { ...companyRoles };
                                      delete next[companyId];
                                      setCompanyRoles(next);
                                    }}
                                  >
                                    Remove
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </fieldset>
                      )}
                    </div>
                  </Dialog.Content>

                  <Dialog.Footer>
                    <Dialog.Close
                      as={Button}
                      severity="secondary"
                      variant="outlined"
                      onClick={resetAddForm}
                    >
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close as={Button} onClick={handleAddUser}>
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

      <div className="user-table-wrap">
        <table
          className="user-table"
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
              <th>Role and company access</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{ textAlign: "center", padding: "1rem" }}
                >
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((curr) => (
                <tr key={getUserId(curr)}>
                  <td className="userpagetext">{curr.name}</td>
                  <td className="userpagetext">{curr.email}</td>
                  <td className="userpagetext">{getUserRoles(curr)}</td>
                  <td>
                    <span className="flex justify-center gap-2 btn_space">
                      <Can I={ACTIONS.UPDATE} a={SUBJECTS.USERS}>
                        <Dialog.Root>
                          <Dialog.Trigger
                            className="btn"
                            onClick={() => handleOpenEdit(curr)}
                          >
                            <img
                              src="edit.svg"
                              height="14px"
                              width="20px"
                              alt="Edit"
                            />
                          </Dialog.Trigger>
                          <Dialog.Portal>
                            <Dialog.Backdrop />
                            <Dialog.Positioner>
                              <Dialog.Popup style={{ width: "26rem" }}>
                                <Dialog.Header>
                                  <Dialog.Title>Edit User</Dialog.Title>
                                </Dialog.Header>
                                <Dialog.Content>
                                  <div className="flex flex-col gap-4">
                                    {/* Name */}
                                    <div className="flex flex-col gap-1.5">
                                      <Label
                                        htmlFor={`edit-name-${getUserId(curr)}`}
                                      >
                                        Name
                                      </Label>
                                      <InputText
                                        id={`edit-name-${getUserId(curr)}`}
                                        value={editUser?.name ?? ""}
                                        onChange={(
                                          e: React.ChangeEvent<HTMLInputElement>,
                                        ) =>
                                          setEditUser(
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
                                      <Label
                                        htmlFor={`edit-email-${getUserId(curr)}`}
                                      >
                                        Email
                                      </Label>
                                      <InputText
                                        id={`edit-email-${getUserId(curr)}`}
                                        type="email"
                                        value={editUser?.email ?? ""}
                                        onChange={(
                                          e: React.ChangeEvent<HTMLInputElement>,
                                        ) =>
                                          setEditUser(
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
                                      <Label
                                        htmlFor={`edit-pwd-${getUserId(curr)}`}
                                      >
                                        New password (optional)
                                      </Label>
                                      <InputText
                                        id={`edit-pwd-${getUserId(curr)}`}
                                        type="password"
                                        placeholder="Enter only to change it"
                                        value={editUser?.password ?? ""}
                                        onChange={(
                                          e: React.ChangeEvent<HTMLInputElement>,
                                        ) =>
                                          setEditUser(
                                            (prev) =>
                                              prev && {
                                                ...prev,
                                                password: e.target.value,
                                              },
                                          )
                                        }
                                      />
                                    </div>

                                    {loginUser.is_super_admin && (
                                      <label className="checkbox-label">
                                        <input
                                          type="checkbox"
                                          checked={
                                            editUser?.is_super_admin || false
                                          }
                                          onChange={(
                                            e: React.ChangeEvent<HTMLInputElement>,
                                          ) =>
                                            setEditUser(
                                              (prev) =>
                                                prev && {
                                                  ...prev,
                                                  is_super_admin:
                                                    e.target.checked,
                                                },
                                            )
                                          }
                                        />
                                        Super Admin (access to all companies)
                                      </label>
                                    )}

                                    {companies.length > 0 && (
                                      <fieldset className="user-company-access">
                                        <legend>Company access</legend>
                                        <div className="user-access-picker flex gap-2 mb-2">
                                          <Select.Root
                                            value={companyToAdd}
                                            onValueChange={(
                                              e: SelectValueChangeEvent,
                                            ) =>
                                              setCompanyToAdd(e.value as string)
                                            }
                                            options={companyOptions}
                                            optionLabel="label"
                                            optionValue="value"
                                            className="w-full"
                                          >
                                            <Select.Trigger>
                                              <Select.Value placeholder="Choose company" />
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

                                          <Select.Root
                                            value={roleToAdd}
                                            onValueChange={(
                                              e: SelectValueChangeEvent,
                                            ) =>
                                              setRoleToAdd(e.value as string)
                                            }
                                            options={companyRoleOptions}
                                            optionLabel="label"
                                            optionValue="value"
                                            className="w-full"
                                          >
                                            <Select.Trigger>
                                              <Select.Value placeholder="Choose role" />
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

                                          <Button
                                            type="button"
                                            severity="secondary"
                                            variant="outlined"
                                            disabled={
                                              !companyToAdd || !roleToAdd
                                            }
                                            onClick={() => {
                                              setCompanyRoles({
                                                ...companyRoles,
                                                [companyToAdd]: roleToAdd,
                                              });
                                              setCompanyToAdd("");
                                              setRoleToAdd("");
                                            }}
                                          >
                                            Add
                                          </Button>
                                        </div>

                                        <ul className="user-access-list">
                                          {Object.entries(companyRoles).map(
                                            ([companyId, roleId]) => {
                                              const companyName =
                                                companies.find(
                                                  (c) =>
                                                    String(c.company_id) ===
                                                    companyId,
                                                )?.name ?? `Company #${companyId}`;

                                              const roleName =
                                                getRoleName(
                                                  roles.find(
                                                    (r) =>
                                                      String(getRoleId(r)) ===
                                                      roleId,
                                                  ),
                                                ) || `Role #${roleId}`;

                                              return (
                                                <li
                                                  key={companyId}
                                                  className="flex justify-between items-center py-1"
                                                >
                                                  <span>
                                                    {companyName} &mdash; {roleName}
                                                  </span>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      const next = {
                                                        ...companyRoles,
                                                      };
                                                      delete next[companyId];
                                                      setCompanyRoles(next);
                                                    }}
                                                  >
                                                    Remove
                                                  </button>
                                                </li>
                                              );
                                            },
                                          )}
                                        </ul>
                                      </fieldset>
                                    )}
                                  </div>
                                </Dialog.Content>

                                <Dialog.Footer>
                                  <Dialog.Close
                                    as={Button}
                                    severity="secondary"
                                    variant="outlined"
                                    onClick={() => {
                                      setEditUser(null);
                                      resetAccessState();
                                    }}
                                  >
                                    Cancel
                                  </Dialog.Close>
                                  <Dialog.Close
                                    as={Button}
                                    onClick={handleEditUser}
                                  >
                                    Save
                                  </Dialog.Close>
                                </Dialog.Footer>
                              </Dialog.Popup>
                            </Dialog.Positioner>
                          </Dialog.Portal>
                        </Dialog.Root>
                      </Can>

                      <Can I={ACTIONS.DELETE} a={SUBJECTS.USERS}>
                        <Dialog.Root>
                          <Dialog.Trigger className="btn">
                            <img src="delete.svg" height="27px" alt="Delete" />
                          </Dialog.Trigger>
                          <Dialog.Portal>
                            <Dialog.Backdrop />
                            <Dialog.Positioner>
                              <Dialog.Popup style={{ width: "26rem" }}>
                                <Dialog.Header>
                                  <Dialog.Title>
                                    {loginUser.is_super_admin
                                      ? `Are you sure to delete ${curr.name}?`
                                      : `Remove ${curr.name} from this company?`}
                                  </Dialog.Title>
                                </Dialog.Header>
                                <Dialog.Content>
                                  <div className="flex flex-col gap-4">
                                    <p className="text-surface-500 dark:text-surface-400 text-sm mt-0 mb-0">
                                      This action cannot be undone. User will be
                                      permanently removed.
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
                                        onClick={() => handleDeleteUser(curr)}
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
                      </Can>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};

export default UserPage;
