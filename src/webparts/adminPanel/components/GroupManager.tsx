/*eslint-disable  @typescript-eslint/no-floating-promises */
/*eslint-disable  @typescript-eslint/no-explicit-any */
/*eslint-disable  @typescript-eslint/explicit-function-return-type */
/*eslint-disable @typescript-eslint/no-unused-vars */
import * as React from "react";
import { GroupManager as GM } from "../services/services";
import { useState, useEffect } from "react";
import { Table, Button, message, Spin, Card, Select } from "antd";
import type { ColumnsType } from "antd/es/table";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { sp } from "@pnp/sp/presets/all";

const { Option } = Select;

interface GroupManagerUIProps {
  props: any;
  groupName: string;
  groupDetail?: any;
  onUserChanged?: () => void;
}

export const GroupManager: React.FC<GroupManagerUIProps> = ({
  props,
  groupName,
  groupDetail,
  onUserChanged,
}) => {
    // console.log(props, "Props in Group Manager");
    // console.log(groupDetail, "Group Detail in Group Manager");
    
    
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const operationalList = "Operations-Grant Permission";
  
 const [siteName, setSiteName] = useState<string>("");

useEffect(() => {
  // Get current site title
  sp.web.select("Title").get().then(web => {
    setSiteName(web.Title);
  });
}, []);
  
  // Fetch users in the group
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const groups: any[] = await GM.getGroupsByName(groupName);
      if (groups && groups.length > 0) {
        const group = groups[0];
        const groupUsers = await GM.getUsersInGroup(group.Id);
        setUsers(groupUsers);
      } else {
        setUsers([]);
      }
    } catch (e: any) {
      message.error(e.message || "Failed to fetch users");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (groupName) fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupName]);

  // Handle user search (People Picker equivalent)
  const handleSearchUser = async (value: string) => {
    if (!value || value.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      // You can replace GM.searchUser with your actual user search function (e.g., Graph API or SP search)
      const results = await GM.searchUser(value);
      setSearchResults(results || []);
    } catch (e: any) {
      message.error("Failed to search users");
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async () => {
    if (!selectedUsers || selectedUsers.length === 0) {
      message.warning("Please select at least one user");
      return;
    }
    // Check for existing users in the group
    const existingLoginNames = users.map((u: any) => u.LoginName);
  const alreadyExist = selectedUsers.filter(u => existingLoginNames.indexOf(u.loginName) !== -1);
    if (alreadyExist.length > 0) {
      message.warning(`User(s) already exist: ${alreadyExist.map(u => u.text).join(", ")}`);
      return;
    }
    setLoading(true);
    try {
      for (const user of selectedUsers) {
        await GM.addUserToGroup(groupName, user.loginName);
        await GM.addUserToGroup(`${siteName} Member`, user.loginName);
      }
      setSelectedUsers([]);
      await fetchUsers();
      const data = {
        Title: groupName,
        UsersName: selectedUsers.map((u) => u.text).join("; "),
        UsersEmail: selectedUsers.map((u) => u.Email).join("; "),
        Status: "Added",
        RunWF: "Yes",
      };
      const response = await sp.web.lists
        .getByTitle(operationalList)
        .items.add(data);
      console.log(response, "Add User Log");
      message.success("User(s) added successfully");
      onUserChanged?.();
    } catch (e: any) {
      message.error(e.message || "Failed to add user");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (loginName: string) => {
    setLoading(true);
    try {
      await GM.removeUserFromGroup(groupName, loginName);

      await fetchUsers();
      const foundUser = users.filter((u) => u.LoginName === loginName)[0];
      const data = {
        Title: groupName,
        UsersName: loginName,
        UsersEmail: foundUser ? foundUser.Email : "",
        Status: "Removed",
        RunWF: "Yes",
      };
      const response = await sp.web.lists
        .getByTitle(operationalList)
        .items.add(data);
      console.log(response, "Remove User Log");

      message.success("User removed successfully");
      onUserChanged?.();
    } catch (e: any) {
      message.error(e.message || "Failed to remove user");
    } finally {
      setLoading(false);
    }
  };

  // Ant Design columns
  const columns: ColumnsType<any> = [
    { title: "Name", dataIndex: "Title", key: "Title", width: "30%" },
    { title: "Email", dataIndex: "Email", key: "Email", width: "45%" },
    {
      title: "Actions",
      key: "actions",
      width: "20%",
      render: (_, record) => (
        <Button
          type="text"
          danger
          icon={<FontAwesomeIcon icon={faTrash} />}
          onClick={() => {
            if (window.confirm(`Are you sure you want to remove user '${record.Title}'?`)) {
              handleRemove(record.LoginName);
            }
          }}
          disabled={loading}
        />
      ),
    },
  ];

  const dataSource = users.map((u, idx) => ({ key: u.Id || idx, ...u }));

  return (
    <Card
      title={
        <span style={{ color: "#6b5aa6" }}>Manage Group: {groupDetail.meta.Label}</span>
      }
      style={{
        maxWidth: 700,
        margin: "0 auto",
        padding: 16,
        background: "#f8f6ff",
        borderRadius: 10,
        boxShadow: "0 2px 8px #e0e0e0",
      }}
    >
      <div
        style={{
          marginBottom: 12,
          display: "flex",
          gap: 8,
          alignItems: "center",
        }}
      >
        {/* People Picker replacement using AntD Select */}
        <Select
          mode="multiple"
          showSearch
          style={{ flex: 1 }}
          placeholder="Search and select users to add"
          filterOption={false}
          onSearch={handleSearchUser}
          notFoundContent={searching ? "Searching..." : "No users found"}
          value={selectedUsers.map(u => ({ value: u.loginName, label: u.text }))}
          onChange={(values, options: any) => {
            // Ensure selectedUsers are set from options, so label/value always match
            const usersData = options.map((o: any) => ({
              loginName: o.value,
              text: o.label,
              Email: o.userEmail,
            }));
            setSelectedUsers(usersData);
          }}
        >
          {searchResults.map((user: any) => (
            <Option
              key={user.LoginName}
              value={user.LoginName}
              label={user.Title}
              userEmail={user.Email}
            >
              {user.Title} ({user.Email})
            </Option>
          ))}
        </Select>

        <Button
          type="primary"
          onClick={handleAdd}
          disabled={loading || selectedUsers.length === 0}
        >
          Add User
        </Button>
      </div>

      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={false}
          bordered
          style={{
            background: "#fff",
            borderRadius: 8,
          }}
        />
      </Spin>
    </Card>
  );
};
