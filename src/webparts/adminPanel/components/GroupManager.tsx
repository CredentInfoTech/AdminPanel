/*eslint-disable  @typescript-eslint/no-floating-promises */
/*eslint-disable  @typescript-eslint/no-explicit-any */
/*eslint-disable  @typescript-eslint/explicit-function-return-type */
/*eslint-disable @typescript-eslint/no-unused-vars */
import * as React from "react";
import { GroupManager as GM } from "../services/services";
import { useState, useEffect } from "react";
import {
  Table,
  Button,
  message,
  Spin,
  Card,
  // Select,
  Input,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash,
  faUsers,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import { sp } from "@pnp/sp/presets/all";
import { faPlus } from "@fortawesome/free-solid-svg-icons";
import {
  PeoplePicker,
  PrincipalType,
} from "@pnp/spfx-controls-react/lib/PeoplePicker";

// const { Option } = Select;

interface GroupManagerUIProps {
  props: any;
  groupName: string;
  groupDetail?: any;
  onUserChanged?: () => void;
  onBack?: () => void;
}

export const GroupManager: React.FC<GroupManagerUIProps> = ({
  props,
  groupName,
  groupDetail,
  onUserChanged,
  onBack,
}) => {
  console.log(props, "Props in Group Manager");
  console.log(groupDetail, "Group Detail in Group Manager");

  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  // const [searchResults, setSearchResults] = useState<any[]>([]);
  // const [searching, setSearching] = useState(false);
  // Removed unused searchText and filteredInfo state (now handled by column search)
  const [sortedInfo, setSortedInfo] = useState<any>({});
  const operationalList = "Operations-Grant Permission";

  //   const [siteName, setSiteName] = useState<string>("");

  // Inject enhanced styles
  useEffect(() => {
    const styleId = "group-manager-enhanced-css";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        /* Custom Scrollbar Styles */
        ::-webkit-scrollbar {
          width: 10px;
          background: #e8f4f8;
          border-radius: 8px;
        }
        ::-webkit-scrollbar-thumb {
          background: #0A5691;
          border-radius: 8px;
          min-height: 40px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #065280;
        }
        ::-webkit-scrollbar-corner {
          background: #e8f4f8;
        }

        /* For Firefox */
        * {
          scrollbar-width: thin;
          scrollbar-color: #0A5691 #e8f4f8;
        }

        /* Enhanced Group Manager Styles */
        .gm-card {
          background: #ffffff !important;
          border-radius: 16px !important;
          box-shadow: 0 4px 24px rgba(10, 86, 145, 0.12) !important;
          border: 1px solid #e8f4f8 !important;
          // max-width: 800px;
          margin: 0 auto;
        }

        .gm-card .ant-card-head {
          background: linear-gradient(135deg, #0A5691 0%, #65B7E9 100%) !important;
          border-radius: 14px 14px 0 0 !important;
          padding: 20px 24px !important;
          border-bottom: none !important;
        }

        .gm-card .ant-card-head-title {
          color: #ffffff !important;
          font-size: 20px !important;
          font-weight: 800 !important;
          letter-spacing: 0.3px !important;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .gm-title-icon {
          width: 44px;
          height: 44px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 20px;
        }

        .gm-card .ant-card-body {
          padding: 28px !important;
          background: #ffffff !important;
        }

        .gm-search-section {
          margin-bottom: 24px;
          display: flex;
          gap: 12px;
          align-items: flex-start;
          width: 100% !important;
        }

        .gm-card .ant-select-selector {
          border: 2px solid #e8f4f8 !important;
          border-radius: 10px !important;
          padding: 8px 12px !important;
          min-height: 44px !important;
          transition: all 0.2s ease !important;
        }

        .gm-card .ant-select-focused .ant-select-selector {
          border-color: #0A5691 !important;
          box-shadow: 0 0 0 3px rgba(10, 86, 145, 0.1) !important;
        }

        .gm-card .ant-select-selection-placeholder {
          color: #999 !important;
          font-weight: 500 !important;
          font-size: 14px !important;
        }

        .gm-card .ant-select-selection-item {
          background: linear-gradient(135deg, #0A5691 0%, #065280 100%) !important;
          color: #ffffff !important;
          border: none !important;
          border-radius: 8px !important;
          padding: 0px 12px !important;
          font-weight: 600 !important;
          font-size: 13px !important;
        }

        .gm-card .ant-select-selection-item-remove {
          color: #ffffff !important;
        }

        .gm-card .ant-btn-primary {
          background: linear-gradient(135deg, #0A5691 0%, #065280 100%) !important;
          border: none !important;
          border-radius: 10px !important;
          padding: 10px 22px !important;
          height: 44px !important;
          font-weight: 700 !important;
          font-size: 14px !important;
          box-shadow: 0 4px 12px rgba(10, 86, 145, 0.15) !important;
          transition: all 0.3s ease !important;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .gm-card .ant-btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #65B7E9 0%, #0A5691 100%) !important;
          transform: translateY(-2px) !important;
          box-shadow: 0 6px 20px rgba(10, 86, 145, 0.25) !important;
        }

        .gm-card .ant-btn-primary:active {
          transform: translateY(0) !important;
        }

        .gm-card .ant-btn-primary:disabled {
          background: #e8f4f8 !important;
          color: #999 !important;
          box-shadow: none !important;
          transform: none !important;
          opacity: 0.6;
        }

        .gm-card .ant-btn-text.ant-btn-dangerous {
          color: #dc3545 !important;
          transition: all 0.2s ease !important;
          border-radius: 8px !important;
          padding: 8px 12px !important;
        }

        .gm-card .ant-btn-text.ant-btn-dangerous:hover {
          background: rgba(220, 53, 69, 0.1) !important;
          color: #c82333 !important;
          transform: scale(1.1) !important;
        }

        .gm-card .ant-table {
          border-radius: 12px !important;
          overflow: hidden !important;
          box-shadow: 0 2px 12px rgba(10, 86, 145, 0.08) !important;
        }

        .gm-card .ant-table-thead > tr > th {
          background: linear-gradient(180deg, #0A5691 0%, #065280 100%) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          font-size: 13px !important;
          letter-spacing: 0.5px !important;
          text-transform: uppercase !important;
          border: none !important;
          padding: 16px !important;
        }

        .gm-card .ant-table-tbody > tr > td {
          border-bottom: 1px solid #e8f4f8 !important;
          font-size: 14px !important;
          color: #333 !important;
          padding: 14px 16px !important;
          transition: all 0.2s ease !important;
        }

        .gm-card .ant-table-tbody > tr:hover > td {
          background: rgba(101, 183, 233, 0.06) !important;
        }

        .gm-card .ant-table-bordered .ant-table-thead > tr > th,
        .gm-card .ant-table-bordered .ant-table-tbody > tr > td {
          border-right: 1px solid #e8f4f8 !important;
        }

        .gm-card .ant-spin {
          color: #0A5691 !important;
        }

        .gm-card .ant-spin-dot-item {
          background-color: #0A5691 !important;
        }

        .gm-card .ant-select-dropdown {
          border-radius: 12px !important;
          box-shadow: 0 8px 32px rgba(10, 86, 145, 0.15) !important;
          border: 1px solid #e8f4f8 !important;
        }

        .gm-card .ant-select-item {
          padding: 10px 16px !important;
          font-size: 14px !important;
          transition: all 0.2s ease !important;
        }

        .gm-card .ant-select-item-option-active {
          background: rgba(101, 183, 233, 0.1) !important;
        }

        .gm-card .ant-select-item-option-selected {
          background: rgba(10, 86, 145, 0.12) !important;
          font-weight: 600 !important;
          color: #0A5691 !important;
        }

        .gm-card .ant-empty-description {
          color: #666 !important;
          font-weight: 500 !important;
        }

        @media (max-width: 768px) {
          .gm-card {
            max-width: 100%;
            margin: 16px;
            border-radius: 12px !important;
          }

          .gm-card .ant-card-head {
            padding: 16px 20px !important;
          }

          .gm-card .ant-card-head-title {
            font-size: 18px !important;
          }

          .gm-card .ant-card-body {
            padding: 20px !important;
          }

          .gm-search-section {
            flex-direction: column;
          }

          .gm-card .ant-btn-primary {
            width: 100%;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  /* useEffect(() => {
    sp.web.select("Title").get().then(web => {
      setSiteName(web.Title);
    });
  }, []);*/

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

  /*const handleSearchUser = async (value: string) => {
    if (!value || value.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const results = await GM.searchUser(value);
      setSearchResults(results || []);
    } catch (e: any) {
      message.error("Failed to search users");
    } finally {
      setSearching(false);
    }
  };*/

  const handlePeoplePickerChange = (items: any[]) => {
    // items contains full user details from SharePoint
    const users = items.map((u) => ({
      loginName: u.id,
      text: u.text,
      Email: u.secondaryText,
    }));

    setSelectedUsers(users);
  };

  //   const handleAdd = async () => {
  //     if (!selectedUsers || selectedUsers.length === 0) {
  //       message.warning("Please select at least one user");
  //       return;
  //     }
  //     const existingLoginNames = users.map((u: any) => u.LoginName);
  //     const alreadyExist = selectedUsers.filter(u => existingLoginNames.indexOf(u.loginName) !== -1);
  //     if (alreadyExist.length > 0) {
  //       message.warning(`User(s) already exist: ${alreadyExist.map(u => u.text).join(", ")}`);
  //       return;
  //     }
  //     setLoading(true);
  //     try {
  //       for (const user of selectedUsers) {
  //         console.log(user, "Adding User");

  //         // await GM.addUserToGroup(groupName, user.loginName);
  //         // await GM.addUserToGroup(`${siteName} Members`, user.loginName);
  //       }
  //       setSelectedUsers([]);
  //       await fetchUsers();
  //       const data = {
  //         Title: groupName,
  //         // Users :
  //         UsersName: selectedUsers.map((u) => u.text).join("; "),
  //         UsersEmail: selectedUsers.map((u) => u.Email).join("; "),
  //         Status: "Added",
  //         RunWF: "Yes",
  //       };
  //       const response = await sp.web.lists
  //         .getByTitle(operationalList)
  //         .items.add(data);
  //       console.log(response, "Add User Log");
  //       message.success("Please be patient the user(s) will be added shortly");
  //       onUserChanged?.();
  //     } catch (e: any) {
  //       message.error(e.message || "Failed to add user");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  /*
  const handleAdd = async () => {
  if (!selectedUsers || selectedUsers.length === 0) {
    message.warning("Please select at least one user");
    return;
  }

  const existingLoginNames = users.map((u: any) => u.LoginName);
  const alreadyExist = selectedUsers.filter(
    (u) => existingLoginNames.indexOf(u.loginName) !== -1
  );

  if (alreadyExist.length > 0) {
    message.warning(
      `User(s) already exist: ${alreadyExist.map((u) => u.text).join(", ")}`
    );
    return;
  }

  setLoading(true);
  try {
    // ✅ 1️⃣ Check if any selected user is already "In-Progress" in operationalList
    const emailsToCheck = selectedUsers.map((u) => u.Email.toLowerCase());

    const inProgressItems = await sp.web.lists
      .getByTitle(operationalList)
      .items.filter(`IsUnderProcess eq 'In-Progress' and Status eq 'Added'`)
      .get();

    const alreadyInProgress = inProgressItems.filter((item: any) =>
      item.UsersEmail?.split(";")
        .map((email: string) => email.trim().toLowerCase())
.some((email: string) => emailsToCheck.indexOf(email) !== -1)
    );

    if (alreadyInProgress.length > 0) {
      const namesInProgress = alreadyInProgress
        .map((i: any) => i.UsersName)
        .join(", ");
      message.warning(
        `The following user(s) are already being added: ${namesInProgress}. Please wait until the process completes.`
      );
      setLoading(false);
      return;
    }

    // ✅ 2️⃣ Add users to SharePoint group
    for (const user of selectedUsers) {
    //   await GM.addUserToGroup(groupName, user.loginName);
console.log(user, "Adding User");

    }

    // ✅ 3️⃣ Resolve SharePoint user IDs for People Picker field
    const resolvedUsers = await Promise.all(
      selectedUsers.map(async (u) => {
        try {
          const userObj = await sp.web.ensureUser(u.loginName);
          return userObj.data.Id;
        } catch (err) {
          console.error(`Failed to resolve user: ${u.loginName}`, err);
          return null;
        }
      })
    );

    const validUserIds = resolvedUsers.filter((id) => id !== null);

    // ✅ 4️⃣ Add operational log entry
    const data = {
      Title: groupName,
      UsersId: { results: validUserIds },
      UsersName: selectedUsers.map((u) => u.text).join("; "),
      UsersEmail: selectedUsers.map((u) => u.Email).join("; "),
      Status: "Added",
      IsUnderProcess: "In-Progress",
      RunWF: "Yes",
    };

    const response = await sp.web.lists
      .getByTitle(operationalList)
      .items.add(data);

    console.log(response, "Add User Log");

    message.success("Please be patient, the user(s) will be added shortly");
    setSelectedUsers([]);
    await fetchUsers();
    onUserChanged?.();
  } catch (e: any) {
    console.error(e);
    message.error(e.message || "Failed to add user");
  } finally {
    setLoading(false);
  }
};*/

  const handleAdd = async () => {
    if (!selectedUsers || selectedUsers.length === 0) {
      message.warning("Please select at least one user");
      return;
    }

    // 🔹 Check duplicates inside 'users' array
    const existingLoginNames = users.map((u: any) => u.LoginName);
    const alreadyExist = selectedUsers.filter(
      (u) => existingLoginNames.indexOf(u.loginName) !== -1
    );

    if (alreadyExist.length > 0) {
      message.warning(
        `User(s) already exist: ${alreadyExist.map((u) => u.text).join(", ")}`
      );
      return;
    }

    setLoading(true);

    try {
      // --------------------------------------------
      // ✅ 1️⃣ Check If Any Selected User Is Already "In-Progress" for SAME GROUP
      // --------------------------------------------

      const emailsToCheck = selectedUsers.map((u) => u.Email.toLowerCase());

      const inProgressItems = await sp.web.lists
        .getByTitle(operationalList)
        .items.filter(
          `IsUnderProcess eq 'In-Progress' 
         and Status eq 'Added' 
         and Title eq '${groupName}'` // 🔥 CHECK SAME GROUP NAME
        )
        .get();

      const alreadyInProgress = inProgressItems.filter((item: any) =>
        item.UsersEmail?.split(";")
          .map((email: string) => email.trim().toLowerCase())
          .some((email: string) => emailsToCheck.indexOf(email) !== -1)
      );

      if (alreadyInProgress.length > 0) {
        const namesInProgress = alreadyInProgress
          .map((i: any) => i.UsersName)
          .join(", ");

        message.warning(
          `The following user(s) are already being added to this group: ${namesInProgress}. Please wait until the current process completes.`
        );

        setLoading(false);
        return;
      }

      // --------------------------------------------
      // ✅ 2️⃣ Add Users to SharePoint Group (Optional)
      // --------------------------------------------
      for (const user of selectedUsers) {
        console.log(user, "Adding User");
        // await GM.addUserToGroup(groupName, user.loginName);
      }

      // --------------------------------------------
      // ✅ 3️⃣ Resolve SharePoint User IDs
      // --------------------------------------------
      const resolvedUsers = await Promise.all(
        selectedUsers.map(async (u) => {
          try {
            const userObj = await sp.web.ensureUser(u.loginName);
            return userObj.data.Id;
          } catch (err) {
            console.error(`Failed to resolve user: ${u.loginName}`, err);
            return null;
          }
        })
      );

      const validUserIds = resolvedUsers.filter((id) => id !== null);

      // --------------------------------------------
      // ✅ 4️⃣ Add Operational Log Entry
      // --------------------------------------------
      const data = {
        Title: groupName,
        UsersId: { results: validUserIds },
        UsersName: selectedUsers.map((u) => u.text).join("; "),
        UsersEmail: selectedUsers.map((u) => u.Email).join("; "),
        Status: "Added",
        IsUnderProcess: "In-Progress",
        RunWF: "Yes",
        Application: groupDetail?.meta?.Application || "",
      };

      const response = await sp.web.lists
        .getByTitle(operationalList)
        .items.add(data);

      console.log(response, "Add User Log");

      // --------------------------------------------
      // ✅ 5️⃣ Final UI Updates
      // --------------------------------------------
      message.success("Please be patient, the user(s) will be added shortly");

      setSelectedUsers([]);
      await fetchUsers();
      onUserChanged?.();
    } catch (e: any) {
      console.error(e);
      message.error(e.message || "Failed to add user");
    } finally {
      setLoading(false);
    }
  };

  /*const handleRemove = async (loginName: string) => {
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
        IsUnderProcess: "In-Progress",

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
  };*/

  const handleRemove = async (loginName: string) => {
    setLoading(true);
    try {
      // Get user info first
      const foundUser = users.filter((u: any) => u.LoginName === loginName)[0];
      if (!foundUser) {
        message.error(`User ${loginName} not found.`);
        return;
      }

      const userEmail = foundUser.Email?.toLowerCase();
      if (!userEmail) {
        message.error(`No email found for ${loginName}.`);
        return;
      }

      const inProgressItems = await sp.web.lists
        .getByTitle(operationalList)
        .items.filter(`IsUnderProcess eq 'In-Progress' and Status eq 'Removed'`)
        .get();

      const alreadyInProgress = inProgressItems.some((item: any) =>
        item.UsersEmail?.split(";")
          .map((email: string) => email.trim().toLowerCase())
          .includes(userEmail)
      );

      if (alreadyInProgress) {
        message.warning(
          `${
            foundUser.Title || loginName
          } is already being removed. Please wait until the process succeeds.`
        );
        return;
      }

      const userObj = await sp.web.ensureUser(loginName);
      const userId = userObj.data.Id;

      const data = {  
        Title: groupName,
        UsersId: { results: [userId] },
        UsersEmail: foundUser.Email,
        UsersName: foundUser.Title,
        Status: "Removed",
        IsUnderProcess: "In-Progress",
        RunWF: "Yes",
                Application: groupDetail?.meta?.Application || "",

      };

      await sp.web.lists.getByTitle(operationalList).items.add(data);

      message.success(
        "User removal initiated successfully pls wait until the process succeeds."
      );

      await fetchUsers();
      onUserChanged?.();
    } catch (e: any) {
      console.error("Error removing user:", e);
      message.error(e.message || "Failed to remove user");
    } finally {
      setLoading(false);
    }
  };

  // Build unique filter options for Name and Email
  // Removed unused nameFilters and emailFilters (now handled by column search)

  // Search state for column header search
  const [searchName, setSearchName] = useState("");
  // Removed unused searchedColumn state
  const [searchEmail, setSearchEmail] = useState("");

  const getColumnSearchProps = (
    dataIndex: string,
    searchValue: string,
    setSearchValue: (val: string) => void
  ) => ({
    filterDropdown: ({
      setSelectedKeys,
      selectedKeys,
      confirm,
      clearFilters,
    }: {
      setSelectedKeys: (keys: React.Key[]) => void;
      selectedKeys: React.Key[];
      confirm: () => void;
      clearFilters: () => void;
    }) => (
      <div style={{ padding: 8 }}>
        <Input.Search
          placeholder={`Search ${dataIndex}`}
          value={selectedKeys[0]}
          onChange={(e) => {
            setSelectedKeys(e.target.value ? [e.target.value] : []);
            setSearchValue(e.target.value);
          }}
          onSearch={() => {
            confirm();
            // setSearchedColumn removed (no longer needed)
          }}
          style={{ marginBottom: 8, display: "block" }}
          allowClear
        />
        <Button
          onClick={() => {
            clearFilters();
            setSearchValue("");
            confirm();
          }}
          size="small"
          style={{ width: 90 }}
        >
          Reset
        </Button>
      </div>
    ),
    filterIcon: (filtered: boolean) => (
      <span style={{ color: filtered ? "#1890ff" : undefined }}>
        <svg
          width="1em"
          height="1em"
          viewBox="0 0 1024 1024"
          fill="currentColor"
        >
          <path d="M349 165h326c6.7 0 12.9 3.4 16.4 9l246.7 384.7c7.2 11.2-1.1 25.3-14.1 25.3H100c-13 0-21.3-14.1-14.1-25.3L332.6 174c3.5-5.6 9.7-9 16.4-9z" />
        </svg>
      </span>
    ),
    onFilter: (value: string | number | boolean, record: any) =>
      (record[dataIndex] || "")
        .toString()
        .toLowerCase()
        .includes((value as string).toLowerCase()),
    filteredValue:
      dataIndex === "Title"
        ? searchName
          ? [searchName]
          : null
        : dataIndex === "Email"
        ? searchEmail
          ? [searchEmail]
          : null
        : null,
  });

  const columns: ColumnsType<any> = [
    {
      title: "Name",
      dataIndex: "Title",
      key: "Title",
      width: "30%",
      sorter: (a, b) => (a.Title || "").localeCompare(b.Title || ""),
      sortOrder: sortedInfo.columnKey === "Title" ? sortedInfo.order : null,
      ellipsis: true,
      ...getColumnSearchProps("Title", searchName, setSearchName),
    },
    {
      title: "Email",
      dataIndex: "Email",
      key: "Email",
      width: "45%",
      sorter: (a, b) => (a.Email || "").localeCompare(b.Email || ""),
      sortOrder: sortedInfo.columnKey === "Email" ? sortedInfo.order : null,
      ellipsis: true,
      ...getColumnSearchProps("Email", searchEmail, setSearchEmail),
    },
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
            if (
              window.confirm(
                `Are you sure you want to remove user '${record.Title}'?`
              )
            ) {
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
      className="gm-card"
      title={
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              className="gm-btn-back"
              style={{
                background: "none",
                border: "none",
                color: "#fff",
                fontSize: 20,
                marginRight: 8,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                padding: 0,
              }}
              onClick={() => onBack && onBack()}
              title="Back"
            >
              <FontAwesomeIcon icon={faArrowLeft} />
            </button>
            <div className="gm-title-icon">
              <FontAwesomeIcon icon={faUsers} />
            </div>
            <span>Manage Group: {groupDetail?.meta?.Label || groupName}</span>
          </div>
        </div>
      }
    >
      {/* <div className="gm-search-section">
        <Select
          mode="multiple"
          showSearch
          style={{ flex: 1 }}
          placeholder="Search and select users to add"
          filterOption={false}
          onSearch={handleSearchUser}
          notFoundContent={searching ? "Searching..." : "No users found"}
          value={selectedUsers.map((u) => ({
            value: u.loginName,
            label: u.text,
          }))}
          onChange={(values, options: any) => {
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
          <FontAwesomeIcon icon={faPlus} />
          Add User
        </Button>
      </div> */}

      <div className="gm-search-section">
        {/* <PeoplePicker
    context={props.context} 
    titleText="Add Users"
    personSelectionLimit={10}
    showHiddenInUI={false}
    principalTypes={[PrincipalType.User]}
    ensureUser={true}
    resolveDelay={300}
    onChange={handlePeoplePickerChange}
  /> */}

        {/* <PeoplePicker
          context={{
            msGraphClientFactory: props.context.msGraphClientFactory,
            spHttpClient: props.context.spHttpClient,
            absoluteUrl: props.context.pageContext.web.absoluteUrl,
          }}
          titleText=""
          personSelectionLimit={20}
          showtooltip={true}
          required={true}
          onChange={handlePeoplePickerChange}
          principalTypes={[PrincipalType.User]}
          resolveDelay={1000}
          // disabled={isDisabled}
          // defaultSelectedUsers={activeUsers}
          styles={{
            root: {
              width: "100%",
              maxHeight: "none",
              overflow: "hidden",
            },
          }}
        /> */}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
            width: "150vh !important",
            // padding: "16px",
            // border: "1px solid #e8f4f8",
            borderRadius: "12px",
            // backgroundColor: "#f9fbfd",
            // boxShadow: "0 4px 12px rgba(10, 86, 145, 0.1)",
          }}
        >
          {/* <label
    style={{
      fontSize: "14px",
      fontWeight: "600",
      color: "#0A5691",
      marginBottom: "8px",
    }}
  >
    Select Users
  </label> */}
          <PeoplePicker
            context={{
              msGraphClientFactory: props.context.msGraphClientFactory,
              spHttpClient: props.context.spHttpClient,
              absoluteUrl: props.context.pageContext.web.absoluteUrl,
            }}
            titleText=""
            personSelectionLimit={20}
            showtooltip={true}
            required={true}
            onChange={handlePeoplePickerChange}
            principalTypes={[PrincipalType.User]}
            resolveDelay={1000}
            styles={{
              root: {
                width: "80vh !important",
                // maxHeight: "none",
                // overflow: "hidden",
                maxHeight: "20vh",
                overflowY: "auto !important",
                border: "1px solid #d9d9d9",
                borderRadius: "8px",
                padding: "8px",
                backgroundColor: "#ffffff",
              },
            }}
          />
        </div>
        <Button
          type="primary"
          onClick={handleAdd}
          disabled={loading || selectedUsers.length === 0}
        >
          <FontAwesomeIcon icon={faPlus} />
          Add User
        </Button>
      </div>

      {/* <Space style={{ marginBottom: 16 }}>
        <Button onClick={() => setSortedInfo({ order: 'descend', columnKey: 'Title' })}>Sort Name Desc</Button>
        <Button onClick={() => setFilteredInfo({})}>Clear filters</Button>
        <Button onClick={() => { setFilteredInfo({}); setSortedInfo({}); }}>Clear filters and sorters</Button>
      </Space> */}
      {/* Removed global search above table, as column header search is now implemented */}
      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={dataSource}
          pagination={{ pageSize: 5 }}
          bordered
          onChange={(pagination, filters, sorter) => {
            // setFilteredInfo removed (no longer needed)
            setSortedInfo(sorter as any);
          }}
        />
      </Spin>
    </Card>
  );
};
