import axios from "axios";
import { api } from "../lib/api";
import { useEffect, useRef, useState } from "react";
import "../styles/App.css";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Can } from "@casl/react";
import { ACTIONS, SUBJECTS } from "../constants/permissions";
import { Toast } from "primereact/toast";
import type {
  Page,
  Permission,
  Role,
  RolePagePermissionItem,
} from "../types/role";

export const RolePagePermissionPage = () => {
  const toast = useRef<Toast>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [newRoleName, setNewRoleName] = useState("");
  const [roleId, setRoleId] = useState<number | null>(null);

  const [rolePagePermissions, setRolePagePermissions] = useState<
    RolePagePermissionItem[]
  >([]);

  const fetchPagesAndPermission = async () => {
    try {
      const pageResponse = await api.get("/page");
      const permissionResponse = await api.get("/permission");
      setPages(pageResponse.data);
      setPermissions(permissionResponse.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await api.get("/role");
      if (response.data) {
        setRoles(response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddRole = async () => {
    try {
      if (newRoleName.trim() === "") return;
      await api.post("/role", {
        role_Name: newRoleName,
      });
      setNewRoleName("");
      fetchRoles();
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

  const handleDeleteRole = async (id: number) => {
    try {
      await api.delete(`/role/${id}`);
      fetchRoles();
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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewRoleName(e.target.value);
  };

  const handleCancelAddRole = () => {
    setNewRoleName("");
  };

  const isChecked = (permission_id: number, page_id: number) => {
    if (Array.isArray(rolePagePermissions)) {
      return rolePagePermissions.some(
        (curr) =>
          curr.permission_id === permission_id && curr.page_id === page_id,
      );
    }
  };

  const handleSavePermissions = async () => {
    try {
      const data = rolePagePermissions.map((curr) => ({
        page_id: curr.page_id,
        permission_id: curr.permission_id,
      }));
      await api.put(`/role-page-permission/${roleId}`, data);
      toast.current?.show({
        severity: "success",
        summary: "Success",
        detail: "Permissions saved",
        life: 3000,
      });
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

  const handlePermissionChange = (permission_id: number, page_id: number) => {
    if (roleId === null) return;
    if (isChecked(permission_id, page_id)) {
      setRolePagePermissions(
        rolePagePermissions.filter(
          (curr) =>
            !(curr.permission_id === permission_id && curr.page_id === page_id),
        ),
      );
    } else {
      setRolePagePermissions([
        ...rolePagePermissions,
        { role_id: roleId, permission_id: permission_id, page_id: page_id },
      ]);
    }
  };

  const handleOpenPermissionDialog = async (role_id: number) => {
    setRoleId(role_id);
    setRolePagePermissions([]);
    try {
      const response = await api.get(`/role-page-permission/${role_id}`);
      setRolePagePermissions(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchRoles();
    fetchPagesAndPermission();
  }, []);

  return (
    <>
      <Toast ref={toast} />
      <div className="flex justify-center">
        <Can I={ACTIONS.CREATE} a={SUBJECTS.ROLES}>
          <Dialog.Root>
            <Dialog.Trigger as={Button} className="add_users_btn">
              Add Role
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop />
              <Dialog.Positioner>
                <Dialog.Popup style={{ width: "24rem" }}>
                  <Dialog.Header>
                    <Dialog.Title>Add Role</Dialog.Title>
                  </Dialog.Header>
                  <Dialog.Content>
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-col gap-1.5">
                        <InputText
                          style={{ width: 300 }}
                          id="role"
                          data-autofocus
                          pt-root-onChange={handleInputChange}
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
                      pt-root-onClick={handleCancelAddRole}
                    >
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close as={Button} onClick={handleAddRole}>
                      Save
                    </Dialog.Close>
                  </Dialog.Footer>
                </Dialog.Popup>
              </Dialog.Positioner>
            </Dialog.Portal>
          </Dialog.Root>
        </Can>
      </div>

      <div className="role_p_p_table">
        <table
          style={{
            width: "25%",
            borderCollapse: "collapse",
            background: "#fff",
          }}
        >
          <thead>
            <tr>
              <th>Roleid</th>
              <th>RoleName</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {roles
              .filter((curr) => curr.role_Name !== "Super Admin")
              .map((role) => (
                <tr key={role.role_id}>
                  <td>{role.role_id}</td>
                  <td>{role.role_Name}</td>
                  <td className="rolepagepermission_btn">
                    <Can I={ACTIONS.DELETE} a={SUBJECTS.ROLES}>
                      <div className="flex justify-center">
                        <Dialog.Root>
                          <Dialog.Trigger>
                            <img
                              src="delete.svg"
                              height="27px"
                              width="25px"
                              alt="Logo"
                            />
                          </Dialog.Trigger>
                          <Dialog.Portal>
                            <Dialog.Backdrop />
                            <Dialog.Positioner>
                              <Dialog.Popup style={{ width: "26rem" }}>
                                <Dialog.Header>
                                  <Dialog.Title>
                                    Are you sure to delete the Role ?
                                  </Dialog.Title>
                                </Dialog.Header>
                                <Dialog.Content>
                                  <div className="flex flex-col gap-4">
                                    <p className="text-surface-500 dark:text-surface-400 text-sm mt-0 mb-0">
                                      This action cannot be undone. Role will be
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
                                        onClick={() =>
                                          handleDeleteRole(Number(role.role_id))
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

                    <Dialog.Root>
                      <Dialog.Trigger
                        className="rolepagepermission_btn  btn"
                        onClick={() =>
                          handleOpenPermissionDialog(Number(role.role_id))
                        }
                      >
                        <img
                          src="permission.svg"
                          height="20px"
                          alt="Logo"
                        />{" "}
                      </Dialog.Trigger>
                      <Dialog.Portal>
                        <Dialog.Backdrop />
                        <Dialog.Positioner>
                          <Dialog.Popup style={{ width: "38rem" }}>
                            <Dialog.Header>
                              <Dialog.Title>
                                Manage {role.role_Name} Permission
                              </Dialog.Title>
                            </Dialog.Header>
                            <Dialog.Content>
                              <div className="flex flex-col gap-4">
                                <table>
                                  <thead>
                                    <tr>
                                      <th>Page</th>
                                      {permissions.map((permissionItem) => (
                                        <th key={permissionItem.permission_id}>
                                          {permissionItem.permission_type}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {pages.map((page) => (
                                      <tr key={page.page_id}>
                                        <td>{page.page_name}</td>
                                        {permissions.map((permissionItem) => (
                                          <td
                                            key={permissionItem.permission_id}
                                          >
                                            <input
                                              type="checkbox"
                                              checked={isChecked(
                                                permissionItem.permission_id,
                                                page.page_id,
                                              )}
                                              onChange={() => {
                                                handlePermissionChange(
                                                  permissionItem.permission_id,
                                                  page.page_id,
                                                );
                                              }}
                                            />
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </Dialog.Content>
                            <Dialog.Footer>
                              <Dialog.Close
                                as={Button}
                                severity="secondary"
                                variant="outlined"
                                pt-root-onClick={handleCancelAddRole}
                              >
                                Cancel
                              </Dialog.Close>
                              <Can I={ACTIONS.UPDATE} a={SUBJECTS.ROLES}>
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handleSavePermissions()}
                                >
                                  Save Permission
                                </Dialog.Close>
                              </Can>
                            </Dialog.Footer>
                          </Dialog.Popup>
                        </Dialog.Positioner>
                      </Dialog.Portal>
                    </Dialog.Root>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
