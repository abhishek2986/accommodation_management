import axios from "axios";
import { useEffect, useState } from "react";
import "./App.css";
import { Button } from "@primereact/ui/button";
import { Dialog } from "@primereact/ui/dialog";
import { InputText } from "@primereact/ui/inputtext";
import { Can } from "@casl/react";

export const RolePagePermission = () => {
  const [pages, setPages] = useState<page[]>([]);
  const [permission, setPermission] = useState<permission[]>([]);
  const [roles, setRoles] = useState([]);
  const [addrole, setAddrole] = useState("");
  const [roleid, setRoleid] = useState<number | null>(null);

  const [rolepagepermission, setRolePagePermission] = useState<any>([]);

  interface rolepagepermisison {
    role_id: number;
    permission_id: number;
    page_id: number;
  }

  interface role {
    role_id: number;
    role_Name: string;
  }

  interface permission {
    permission_id: number;
    permission_type: string;
  }

  interface page {
    page_id: number;
    page_name: string;
  }

  const fetchPagesAndPermission = async () => {
    try {
      const pageres = await axios.get("http://localhost:4000/page");
      const permisssionres = await axios.get(
        "http://localhost:4000/permission",
      );
      setPages(pageres.data);
      setPermission(permisssionres.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchRoles = async () => {
    try {
      const response = await axios.get("http://localhost:4000/role");
      if (response.data) {
        setRoles(response.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleaddroles = async () => {
    try {
      if (addrole.trim() === "") return;
      await axios.post("http://localhost:4000/role", { role_Name: addrole });
      setAddrole("");
      fetchRoles();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleDeletebtn = async (id: number) => {
    try {
      await axios.delete(`http://localhost:4000/role/${id}`);
      fetchRoles();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handleInputchange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddrole(e.target.value);
  };

  const handledropbtn = () => {
    setAddrole("");
  };

  const ischecked = (permission_id: number, page_id: number) => {
    if (Array.isArray(rolepagepermission)) {
      return rolepagepermission.some(
        (curr: rolepagepermisison) =>
          curr.permission_id === permission_id && curr.page_id === page_id,
      );
    }
  };

  const handlepermissionsave = async () => {
    try {
      const data = rolepagepermission.map((curr: rolepagepermisison) => ({
        page_id: curr.page_id,
        permission_id: curr.permission_id,
      }));
      await axios.put(
        `http://localhost:4000/role-page-permission/${roleid}`,
        data,
      );
      alert("Permissions saved");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        alert(error.response?.data.message);
      }
    }
  };

  const handlepermissionchange = (permission_id: number, page_id: number) => {
    if (ischecked(permission_id, page_id)) {
      setRolePagePermission(
        rolepagepermission.filter(
          (curr: rolepagepermisison) =>
            !(curr.permission_id === permission_id && curr.page_id === page_id),
        ),
      );
    } else {
      setRolePagePermission([
        ...rolepagepermission,
        { role_id: roleid, permission_id: permission_id, page_id: page_id },
      ]);
    }
  };

  const handle_permission_dialoguebox_open = async (role_id: number) => {
    setRoleid(role_id);
    setRolePagePermission([]);
    try {
      const response = await axios.get(
        `http://localhost:4000/role-page-permission/${role_id}`,
      );
      setRolePagePermission(response.data);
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
      <div className="flex justify-center">
        <Can I="Create" a="Roles">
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
                          pt-root-onChange={handleInputchange}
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
                      pt-root-onClick={handledropbtn}
                    >
                      Cancel
                    </Dialog.Close>
                    <Dialog.Close as={Button} onClick={handleaddroles}>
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
              .filter((curr: role) => curr.role_Name !== "Super Admin")
              .map((role: role) => (
                <tr key={role.role_id}>
                  <td>{role.role_id}</td>
                  <td>{role.role_Name}</td>
                  <td className="rolepagepermission_btn">
                    <Can I="Delete" a="Roles">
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
                                          handleDeletebtn(Number(role.role_id))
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
                          handle_permission_dialoguebox_open(
                            Number(role.role_id),
                          )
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
                                      {permission.map((permisn: permission) => (
                                        <th key={permisn.permission_id}>
                                          {permisn.permission_type}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {pages.map((page: page) => (
                                      <tr key={page.page_id}>
                                        <td>{page.page_name}</td>
                                        {permission.map(
                                          (permisn: permission) => (
                                            <td key={permisn.permission_id}>
                                              <input
                                                type="checkbox"
                                                checked={ischecked(
                                                  permisn.permission_id,
                                                  page.page_id,
                                                )}
                                                onChange={() => {
                                                  handlepermissionchange(
                                                    permisn.permission_id,
                                                    page.page_id,
                                                  );
                                                }}
                                              />
                                            </td>
                                          ),
                                        )}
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
                                pt-root-onClick={handledropbtn}
                              >
                                Cancel
                              </Dialog.Close>
                              <Can I="Update" a="Roles">
                                <Dialog.Close
                                  as={Button}
                                  onClick={() => handlepermissionsave()}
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
