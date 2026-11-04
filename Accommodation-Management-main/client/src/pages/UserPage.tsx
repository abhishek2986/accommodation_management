"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Label } from "@primereact/ui/label";
import { ChevronDown } from "@primeicons/react/chevron-down";
import { Select, type SelectValueChangeEvent } from "@primereact/ui/select";
import { Can } from "@casl/react";
import "./App.css";

type RoleRecord = {
  role_id?: number;
  role_Name?: string;
};

type CompanyRecord = {
  company_id?: number;
  name: string;
};

type CompanyLinkRecord = {
  company_id: number;
  role_id: number;
  company?: CompanyRecord;
  role?: RoleRecord;
};

type UserRecord = {
  user_id?: number;
  name: string;
  email: string;
  is_super_admin?: boolean;
  companyLinks?: CompanyLinkRecord[];
};

const Userpage = () => {
  const loginuser = JSON.parse(localStorage.getItem("user") || "{}");
  const activecompanyid = localStorage.getItem("companyid");

  const [users, setUsers] = useState<UserRecord[]>([]);
  const [roles, setRoles] = useState<RoleRecord[]>([]);
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);

  const [addUser, setAddUser] = useState({
    name: "",
    email: "",
    password: "",
    is_super_admin: false,
  });

  const [editUser, setEditUser] = useState<any>(null);

  const [companyRoles, setCompanyRoles] = useState<Record<string, string>>({});
  const [companyToAdd, setCompanyToAdd] = useState("");
  const [roleToAdd, setRoleToAdd] = useState("");

  const getRoleId = (role: RoleRecord) => role.role_id;
  const getRoleName = (role?: RoleRecord) =>
    role?.role_Name ?? role?.role_Name ?? "";
  const getUserId = (user: UserRecord) => user.user_id;

  const companyRoleOptions = roles
    .filter((role) => role.role_Name !== "Super Admin")
    .map((role) => ({
      label: getRoleName(role) || `Role #${getRoleId(role)}`,
      value: String(getRoleId(role)),
    }));

  const companyOptions = companies
    .filter((c) => {
      const cid = String(c.company_id);
      if (!loginuser.is_super_admin && cid !== activecompanyid) {
        return false;
      }
      return !companyRoles[cid];
    })
    .map((c) => ({
      label: c.name,
      value: String(c.company_id),
    }));

  const loadData = async () => {
    try {
      const [usersRes, rolesRes, companiesRes] = await Promise.all([
        axios.get("http://localhost:4000/user"),
        axios.get("http://localhost:4000/role"),
        axios.get("http://localhost:4000/company"),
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
      const res = await axios.get("http://localhost:4000/user");
      setUsers(Array.isArray(res.data) ? res.data : []);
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
      await axios.post("http://localhost:4000/user", {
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
        alert(error.response?.data.message);
      }
    }
  };

  const handleOpenEdit = async (user: UserRecord) => {
    resetAccessState();
    setEditUser({
      ...user,
      password: "",
    });

    const userId = getUserId(user);
    if (!userId) return;

    try {
      const res = await axios.get(`http://localhost:4000/user/${userId}`);
      const currentUser = res.data as UserRecord;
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
      await axios.patch(`http://localhost:4000/user/${userId}`, {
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
        alert(error.response?.data.message);
      }
    }
  };

  const handleDeleteUser = async (user: UserRecord) => {
    const userId = getUserId(user);
    if (!userId) return;

    try {
      await axios.delete(`http://localhost:4000/user/${userId}`);
      await loadUsers();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const getUserRoles = (user: UserRecord) => {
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
      <div className="flex justify-center">
        <Can I="Create" a="Users">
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
                          onChange={(e) =>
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
                          onChange={(e) =>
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
                          onChange={(e) =>
                            setAddUser({ ...addUser, password: e.target.value })
                          }
                          placeholder="Minimum 8 characters"
                        />
                      </div>

                      {loginuser.is_super_admin && (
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
                            {Object.entries(companyRoles).map(([cid, rid]) => {
                              const cName =
                                companies.find(
                                  (c) => String(c.company_id) === cid,
                                )?.name ?? `Company #${cid}`;

                              const rName =
                                getRoleName(
                                  roles.find(
                                    (r) => String(getRoleId(r)) === rid,
                                  ),
                                ) || `Role #${rid}`;

                              return (
                                <li
                                  key={cid}
                                  className="flex justify-between items-center py-1"
                                >
                                  <span>
                                    {cName} &mdash; {rName}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = { ...companyRoles };
                                      delete next[cid];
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
                      <Can I="Update" a="Users">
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
                                        onChange={(e) =>
                                          setEditUser({
                                            ...editUser,
                                            name: e.target.value,
                                          })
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
                                        onChange={(e) =>
                                          setEditUser({
                                            ...editUser,
                                            email: e.target.value,
                                          })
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
                                        onChange={(e) =>
                                          setEditUser({
                                            ...editUser,
                                            password: e.target.value,
                                          })
                                        }
                                      />
                                    </div>

                                    {loginuser.is_super_admin && (
                                      <label className="checkbox-label">
                                        <input
                                          type="checkbox"
                                          checked={
                                            editUser?.is_super_admin || false
                                          }
                                          onChange={(
                                            e: React.ChangeEvent<HTMLInputElement>,
                                          ) =>
                                            setEditUser({
                                              ...editUser,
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
                                            ([cid, rid]) => {
                                              const cName =
                                                companies.find(
                                                  (c) =>
                                                    String(c.company_id) ===
                                                    cid,
                                                )?.name ?? `Company #${cid}`;

                                              const rName =
                                                getRoleName(
                                                  roles.find(
                                                    (r) =>
                                                      String(getRoleId(r)) ===
                                                      rid,
                                                  ),
                                                ) || `Role #${rid}`;

                                              return (
                                                <li
                                                  key={cid}
                                                  className="flex justify-between items-center py-1"
                                                >
                                                  <span>
                                                    {cName} &mdash; {rName}
                                                  </span>
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      const next = {
                                                        ...companyRoles,
                                                      };
                                                      delete next[cid];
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

                      <Can I="Delete" a="Users">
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
                                    {loginuser.is_super_admin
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

export default Userpage;
