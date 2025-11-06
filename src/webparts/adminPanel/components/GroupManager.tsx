/*eslint-disable  @typescript-eslint/no-floating-promises */
/*eslint-disable  @typescript-eslint/no-explicit-any */
/*eslint-disable  @typescript-eslint/explicit-function-return-type */
import * as React from "react";
import { GroupManager as GM } from "../services/services";
import { useState, useEffect } from "react";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
// import { PeoplePicker, PrincipalType } from "@pnp/spfx-controls-react/lib/controls/peoplepicker";

interface GroupManagerUIProps {
  props: any;
  groupName: string;
  onUserChanged?: () => void;
}

export const GroupManager: React.FC<GroupManagerUIProps> = ({
  props,
  groupName,
  onUserChanged,
}) => {
  const [newUser, setNewUser] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  console.log("GroupManager props:", props);
  // Fetch users for the group
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get group by name, then get users
      const groups: any[] = await GM.getGroupsByName(groupName);
      if (groups && groups.length > 0) {
        const group = groups[0];
        const groupUsers = await GM.getUsersInGroup(group.Id);
        setUsers(groupUsers);
      } else {
        setUsers([]);
      }
    } catch (e: any) {
      setError(e.message || "Failed to fetch users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (groupName) fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupName]);

  const handleAdd = async () => {
    if (!newUser) return;
    setLoading(true);
    setError(null);
    try {
      await GM.addUserToGroup(groupName, newUser);
      setNewUser("");
      await fetchUsers();
      if (onUserChanged) onUserChanged();
    } catch (e: any) {
      setError(e.message || "Failed to add user");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (loginName: string) => {
    setLoading(true);
    setError(null);
    try {
      await GM.removeUserFromGroup(groupName, loginName);
      await fetchUsers();
      if (onUserChanged) onUserChanged();
    } catch (e: any) {
      setError(e.message || "Failed to remove user");
    } finally {
      setLoading(false);
    }
  };

  // DataGrid columns for users
  const userCols: GridColDef[] = [
    { field: "Title", headerName: "Name", width: 180 },
    { field: "Email", headerName: "Email", width: 220 },
    {
      field: "__actions",
      headerName: "Actions",
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: any) => (
        <button
          className="btn btn-sm btn-danger"
          onClick={() => handleRemove(params.row.LoginName)}
          disabled={loading}
        >
          Remove
        </button>
      ),
    },
  ];

  const userRows = users.map((u, idx) => ({ id: u.Id || idx, ...u }));

  return (
    <div
      style={{
        maxWidth: 700,
        margin: "0 auto",
        padding: 16,
        background: "#f8f6ff",
        borderRadius: 10,
        boxShadow: "0 2px 8px #e0e0e0",
      }}
    >
      <h4 style={{ color: "#6b5aa6" }}>Manage Group: {groupName}</h4>
      <div
        style={{
          marginBottom: 12,
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        {/* <input
          type="text"
          className="form-control"
          placeholder="User login/email to add"
          value={newUser}
          onChange={e => setNewUser(e.target.value)}
          disabled={loading}
          style={{ maxWidth: 260 }}
        /> */}
        
        {/* <PeoplePicker
          context={{
            msGraphClientFactory: props.context.msGraphClientFactory,
            spHttpClient: props.context.spHttpClient,
            absoluteUrl: props.context.pageContext.web.absoluteUrl,
          }}
          personSelectionLimit={1}
          showtooltip={true}
          required={true}
          // defaultSelectedUsers={peoplePickerValue}
          principalTypes={[PrincipalType.User]}
          resolveDelay={1000}
        /> */}
        <button
          className="btn btn-primary"
          onClick={handleAdd}
          disabled={loading || !newUser}
        >
          Add User
        </button>
      </div>
      {error && <div style={{ color: "red", marginBottom: 8 }}>{error}</div>}
      <div
        style={{
          height: 400,
          width: "100%",
          background: "#fff",
          borderRadius: 8,
          boxShadow: "0 1px 4px #e0e0e0",
        }}
      >
        <DataGrid
          rows={userRows}
          columns={userCols}
          autoHeight
          hideFooterSelectedRowCount
        />
      </div>
    </div>
  );
};
