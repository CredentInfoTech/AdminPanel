// Inject custom scrollbar styles for theme color
/*eslint-disable  dot-notation */
/*eslint-disable  @typescript-eslint/no-unused-vars*/
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const styleId = "listdatagrid-scrollbar-css";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.innerHTML = `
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
      * {
        scrollbar-width: thin;
        scrollbar-color: #0A5691 #e8f4f8;
      }
    `;
    document.head.appendChild(style);
  }
}
/*eslint-disable @typescript-eslint/no-explicit-any */
/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/no-use-before-define */
/*eslint-disable  @typescript-eslint/explicit-function-return-type */
/*eslint-disable prefer-const */
import * as React from "react";
import { useEffect, useState } from "react";
import { DataGrid, GridColDef, GridRowsProp } from "@mui/x-data-grid";
import { Toggle } from "@fluentui/react/lib/Toggle";
import "@pnp/sp/webs";
import "@pnp/sp/lists";
import "@pnp/sp/items";
import "@pnp/sp/fields";
import { sp } from "@pnp/sp/presets/all";
import {
  faPlus,
  faTimes,
  faSave,
  faDatabase,
  faArrowLeft,
} from "@fortawesome/free-solid-svg-icons";
import {
  Checkbox,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
} from "@mui/material";
import OutlinedInput from "@mui/material/OutlinedInput";
import ListItemText from "@mui/material/ListItemText";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit } from "@fortawesome/free-solid-svg-icons";
export interface IListDataGridProps {
  props: any;
  listName?: string;
  listDetails?: any;
}

export const ListDataGrid: React.FC<IListDataGridProps> = ({
  props,
  listName,
  listDetails,
}) => {
  // Add a back button handler prop if needed in the future
  // const { onBack } = props || {};
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any[] | null>(null);
  const [rows, setRows] = useState<GridRowsProp>([]);
  const [columns, setColumns] = useState<GridColDef[]>([]);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [newItemValues, setNewItemValues] = useState<Record<string, any>>({});
  const [editItemValues, setEditItemValues] = useState<Record<
    string,
    any
  > | null>(null);
  const [showEdit, setShowEdit] = useState<boolean>(false);
  console.log("List Grid Props", props);

  // Inject enhanced styles
  useEffect(() => {
    const styleId = "listdatagrid-enhanced-css";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
        /* Enhanced ListDataGrid Styles */
        .ldg-container {
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 4px 24px rgba(10, 86, 145, 0.12);
          padding: 28px;
          border: 1px solid #e8f4f8;
        }

        .ldg-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e8f4f8;
        }

        .ldg-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .ldg-title-icon {
          width: 44px;
          height: 44px;
          background: linear-gradient(135deg, #0A5691 0%, #65B7E9 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-size: 20px;
          box-shadow: 0 4px 12px rgba(10, 86, 145, 0.2);
        }

        .ldg-title-text h3 {
          margin: 0;
          font-size: 22px;
          font-weight: 800;
          color: #0A5691;
          letter-spacing: 0.3px;
        }

        .ldg-title-text p {
          margin: 4px 0 0 0;
          font-size: 13px;
          color: #666;
          font-weight: 500;
        }

        .ldg-btn {
          padding: 10px 22px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(10, 86, 145, 0.15);
        }

        .ldg-btn-primary {
          background: linear-gradient(135deg, #0A5691 0%, #065280 100%);
          color: #ffffff;
        }

        .ldg-btn-primary:hover {
          background: linear-gradient(135deg, #65B7E9 0%, #0A5691 100%);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(10, 86, 145, 0.25);
        }

        .ldg-btn-secondary {
          background: #ffffff;
          color: #0A5691;
          border: 2px solid #0A5691;
          box-shadow: none;
        }

        .ldg-btn-secondary:hover {
          background: #0A5691;
          color: #ffffff;
        }

        .ldg-btn:active {
          transform: translateY(0);
        }

        .ldg-loading {
          text-align: center;
          padding: 40px;
          color: #0A5691;
          font-weight: 600;
          font-size: 16px;
        }

        .ldg-spinner {
          display: inline-block;
          width: 40px;
          height: 40px;
          border: 4px solid #e8f4f8;
          border-top: 4px solid #0A5691;
          border-radius: 50%;
          animation: ldg-spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes ldg-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .ldg-error {
          background: linear-gradient(135deg, #dc3545 0%, #c82333 100%);
          color: #ffffff;
          padding: 14px 18px;
          border-radius: 10px;
          margin-bottom: 16px;
          font-weight: 600;
          font-size: 14px;
          box-shadow: 0 4px 12px rgba(220, 53, 69, 0.2);
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .ldg-error::before {
          content: "⚠️";
          font-size: 18px;
        }

        /* Modal Overlay */
        .ldg-modal-overlay {
          position: fixed;
          left: 0;
          top: 0;
          right: 0;
          bottom: 0;
          background: rgba(10, 86, 145, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          // z-index: 9999;
          animation: ldg-fadeIn 0.3s ease;
        }

        @keyframes ldg-fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .ldg-modal {
          background: #ffffff;
          border-radius: 16px;
          width: 520px;
          max-width: 92%;
          box-shadow: 0 12px 48px rgba(10, 86, 145, 0.3);
          animation: ldg-slideUp 0.3s ease;
          border: 2px solid #e8f4f8;
        }

        @keyframes ldg-slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .ldg-modal-header {
          background: linear-gradient(135deg, #0A5691 0%, #65B7E9 100%);
          padding: 20px 24px;
          border-radius: 14px 14px 0 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .ldg-modal-header h5 {
          margin: 0;
          color: #ffffff;
          font-size: 20px;
          font-weight: 800;
          letter-spacing: 0.3px;
        }

        .ldg-modal-close {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: #ffffff;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          font-size: 16px;
        }

        .ldg-modal-close:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: rotate(90deg);
        }

        .ldg-modal-body {
          padding: 24px;
          max-height: 450px;
          overflow-y: auto;
        }

        .ldg-modal-body::-webkit-scrollbar {
          width: 8px;
        }

        .ldg-modal-body::-webkit-scrollbar-track {
          background: #f0f0f0;
          border-radius: 4px;
        }

        .ldg-modal-body::-webkit-scrollbar-thumb {
          background: #0A5691;
          border-radius: 4px;
        }

        .ldg-form-group {
          margin-bottom: 18px;
        }

        .ldg-form-label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          color: #0A5691;
          margin-bottom: 8px;
          letter-spacing: 0.3px;
        }

        .ldg-form-input {
          width: 100%;
          padding: 12px 14px;
          border: 2px solid #e8f4f8;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          color: #333;
          transition: all 0.2s ease;
          box-sizing: border-box;
        }

        .ldg-form-input:focus {
          outline: none;
          border-color: #0A5691;
          box-shadow: 0 0 0 3px rgba(10, 86, 145, 0.1);
        }

        .ldg-modal-footer {
          padding: 16px 24px;
          border-top: 2px solid #e8f4f8;
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }

        /* DataGrid Enhancements */
        .MuiDataGrid-root {
          border: none !important;
          border-radius: 12px !important;
          overflow: hidden;
          box-shadow: 0 2px 12px rgba(10, 86, 145, 0.08) !important;
        }

        .MuiDataGrid-columnHeaders {
          background: linear-gradient(180deg, #0A5691 0%, #065280 100%) !important;
          border-radius: 0 !important;
        }

        .MuiDataGrid-columnHeader {
          color: #ffffff !important;
          font-weight: 700 !important;
          font-size: 13px !important;
          letter-spacing: 0.5px !important;
          text-transform: uppercase;
        }

        .MuiDataGrid-columnHeaderTitle {
          font-weight: 700 !important;
        }

        .MuiDataGrid-columnSeparator {
          display: none !important;
        }

        .MuiDataGrid-cell {
          border-bottom: 1px solid #e8f4f8 !important;
          font-size: 14px !important;
          color: #333 !important;
          padding: 14px 16px !important;
        }

        .MuiDataGrid-row {
          transition: all 0.2s ease !important;
        }

        .MuiDataGrid-row:hover {
          background: rgba(101, 183, 233, 0.06) !important;
          cursor: pointer;
        }

        .MuiDataGrid-row.Mui-selected {
          background: rgba(10, 86, 145, 0.08) !important;
        }

        .MuiDataGrid-footerContainer {
          border-top: 2px solid #e8f4f8 !important;
          background: #fafbfc !important;
        }

        .MuiDataGrid-cell--editable {
          background: rgba(101, 183, 233, 0.03);
        }

        .MuiDataGrid-cell--editing {
          background: rgba(101, 183, 233, 0.12) !important;
          box-shadow: inset 0 0 0 2px #0A5691 !important;
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const parseColumns = (cols: any) => {
    if (!cols) return ["Title"];
    if (Array.isArray(cols)) return cols;
    if (typeof cols === "string") {
      return cols
        .split(",")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);
    }
    return ["Title"];
  };

  const fetchListItems = async (listTitle: string, columns: any) => {
    try {
      setLoading(true);
      setError(null);
      const selectCols = parseColumns(columns);
      const selectStr = selectCols.join(",");
      const items = await sp.web.lists
        .getByTitle(listTitle)
        .items.select(selectStr)
        .get();
      setData(items || []);
    } catch (err: any) {
      console.error("Error fetching list items", err);
      setError(err?.message || String(err));
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchGroupDetail = async (groupName: string) => {
    try {
      setLoading(true);
      setError(null);
      const groups: any[] = await sp.web.siteGroups
        .filter(`Title eq '${groupName.replace(/'/g, "''")}'`)
        .get();
      if (!groups || groups.length === 0) {
        setData([]);
        return;
      }
      const group = groups[0];
      let users: any[] = [];
      try {
        users = await sp.web.siteGroups.getById(group.Id).users.get();
      } catch (uErr) {
        console.warn("Could not fetch users for group", uErr);
      }
      setData([{ ...group, users }]);
    } catch (err: any) {
      console.error("Error fetching group details", err);
      setError(err?.message || String(err));
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!listName || !listDetails) return;

    const typeField =
      (listDetails.meta && (listDetails.meta.Types || listDetails.meta.Type)) ||
      listDetails.Types ||
      listDetails.Type ||
      listDetails.typeName ||
      "";
    const columnsField =
      (listDetails.meta &&
        (listDetails.meta.Columns || listDetails.meta.EditableColumns)) ||
      listDetails.Columns ||
      listDetails.EditableColumns ||
      "";

    const typeNormalized = (typeField || "").toString();

    const listLike = ["Types", "List", "Lists", "Type", "TypesList"];
    const isListCase = listLike.indexOf(typeNormalized) !== -1;
    const isGroupCase = typeNormalized === "Group";

    if (isListCase) {
      fetchListItems(listName, columnsField || "Title");
    } else if (isGroupCase) {
      fetchGroupDetail(listName);
    } else {
      fetchListItems(listName, columnsField || "Title").catch(() =>
        fetchGroupDetail(listName)
      );
    }
  }, [listName, listDetails]);

  useEffect(() => {
    if (!data) {
      setRows([]);
      setColumns([]);
      return;
    }

    const sample = data[0] || {};

    const editableColsRaw =
      (listDetails &&
        ((listDetails.meta && listDetails.meta.EditableColumns) ||
          listDetails.EditableColumns)) ||
      "";
    const editableCols = parseColumns(editableColsRaw).map((c: string) => c);

    const columnsField =
      (listDetails &&
        ((listDetails.meta && listDetails.meta.Columns) ||
          listDetails.Columns)) ||
      "";
    let colNames = parseColumns(columnsField);
    if (!colNames || colNames.length === 0) {
      colNames = Object.keys(sample).filter((k) => k !== "raw");
    }

    if (colNames.indexOf("ID") === -1 && colNames.indexOf("Id") === -1) {
      colNames = ["ID", ...colNames];
    }

    const renderHyperlink = (url: string, description: string) => (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "#0A5691", textDecoration: "none" }}
      >
        {description || url}
      </a>
    );

    // Update the grid to display the Interval column with values separated by commas.
    const gridCols: GridColDef[] = colNames.map((c: string, index: number) => {
      const field = c === "ID" || c === "Id" ? "id" : c;
      const isActive = field === "Active";

      if (field === "id") {
        return {
          field: "sno",
          headerName: "S.No",
          width: 100,
          valueGetter: (params) =>
            params.api.getRowIndexRelativeToVisibleRows(params.id) + 1, // Generate serial number using visible row index
        };
      }

      return {
        field,
        headerName: c,
        width: 160,
        editable:
          listName !== "Master - Website" &&
          editableCols.indexOf(c) !== -1 &&
          field !== "id",
        renderCell:
          field === "WebURL"
            // ? (params) => {
            //     const value = params.value;
            //     if (value && typeof value === "string") {
            //       try {
            //         const parsed = JSON.parse(value);
            //         return renderHyperlink(parsed.Description, parsed.Description);
            //       } catch (e) {
            //         console.error("Failed to parse WebURL value:", value);
            //       }
            //     }
            //     return value;
            //   }
          ? (params) => {
      const value = params.value;
      if (value && typeof value === "string") {
        try {
          const parsed = JSON.parse(value);

          // parsed.Description, parsed.Url
          return renderHyperlink(parsed.Url, parsed.Description);
        } catch (e) {
          console.error("Failed to parse Url value:", value);
        }
      }
      return value;
    }
            : field === "Interval"
            ? (params) => {
                const value = params.value;
                // Avoid using startsWith/endsWith to support older TS lib targets — use char access instead
                if (
                  typeof value === "string" &&
                  value.length >= 2 &&
                  value.charAt(0) === "[" &&
                  value.charAt(value.length - 1) === "]"
                ) {
                  try {
                    const parsed = JSON.parse(value);
                    if (Array.isArray(parsed)) {
                      return parsed.join(", "); // Convert array to comma-separated string in the grid view
                    }
                  } catch (e) {
                    console.error("Failed to parse Interval value:", value);
                  }
                }
                return value;
              }
            : isActive
            ? (params) => (
                <Toggle
                  checked={params.value === true}
                  onChange={(_, checked) => {
                    const newRow = { ...params.row, Active: checked };
                    processRowUpdate(newRow);
                  }}
                />
              )
            : undefined,
        type: isActive ? "boolean" : undefined,
      } as GridColDef;
    });

    if (listName === "Master - Website") {
      gridCols.push({
        field: "action",
        headerName: "Action",
        width: 120,
        renderCell: (params) => (
          <button
            onClick={() => handleEditClick(params.row)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#fff",
              backgroundColor: "#0A5691",
              padding: 8,
              borderRadius: 6,
              textAlign: "center",
              alignItems: "center",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <FontAwesomeIcon icon={faEdit} style={{ height: 20 }} />
          </button>
        ),
      });
    }

    const gridRows: any[] = data
      .map((item: any, idx: number) => {
        const id = item.Id || item.ID || item.id || idx;
        const row: any = { id };
        colNames.forEach((c: string) => {
          if (c === "ID" || c === "Id") {
            row[c] = id;
          } else if (c === "WebURL" && item[c]) {
            row[c] = item[c];
          } else if (c === "Interval" && Array.isArray(item[c])) {
            row[c] = item[c].join(", "); // Convert array to comma-separated string
          } else {
            row[c] = item[c];
          }
        });
        row.__raw = item;
        return row;
      })
      .sort((a, b) => b.id - a.id); // Sort rows by ID in descending order

    setColumns(gridCols);
    setRows(gridRows as GridRowsProp);
  }, [data, listDetails]);

  const editableColsRaw =
    (listDetails &&
      ((listDetails.meta && listDetails.meta.EditableColumns) ||
        listDetails.EditableColumns)) ||
    "";

 /* const processRowUpdate = async (newRow: any) => {
    if (!listName) throw new Error("No list selected");
    const updatePayload: Record<string, any> = {};
    const editable = parseColumns(editableColsRaw);
    editable.forEach((col: string) => {
      if (col === "ID" || col === "Id") return;
      const val =
        newRow[col] !== undefined ? newRow[col] : newRow[col.toLowerCase()];

      if (col === "WebURL" && val) {
        updatePayload[col] = JSON.stringify({
          Description: val.Description || val,
        });
      } else if (val !== undefined) {
        updatePayload[col] = val;
      }
    });

    try {
      await sp.web.lists
        .getByTitle(listName)
        .items.getById(newRow.id)
        .update(updatePayload);
      setRows((prev) =>
        prev.map((r: any) => (r.id === newRow.id ? newRow : r))
      );
      return newRow;
    } catch (err: any) {
      console.error("Failed to update item", err);
      throw err;
    }
  };*/

  const processRowUpdate = async (newRow: any) => {
  if (!listName) throw new Error("No list selected");

  const updatePayload: Record<string, any> = {};
  const editable = parseColumns(editableColsRaw);

  editable.forEach((col: string) => {
    if (col === "ID" || col === "Id") return;

    // Get correct value
    const val =
      newRow[col] !== undefined ? newRow[col] : newRow[col.toLowerCase()];

    // --- Handle URL/WebURL field ---
    if ((col === "Url" || col === "WebURL") && val) {
      let description = "";
      let url = "";

      // Case 1: Already JSON string
      if (typeof val === "string") {
        try {
          const parsed = JSON.parse(val);
          description = parsed.Description || val;
          url = parsed.Url || parsed.Description || val;
        } catch {
          // Case 2: Plain string
          description = val;
          url = val;
        }
      }

      // Case 3: Value is object {Description, Url}
      else if (typeof val === "object") {
        description = val.Description || "";
        url = val.Url || val.Description || "";
      }

      updatePayload[col] = JSON.stringify({
        Description: description,
        Url: url,
      });

      return;
    }

    // --- Prevent arrays from breaking SharePoint ---
    if (Array.isArray(val)) {
      updatePayload[col] = JSON.stringify(val);
      return;
    }

    // Default
    if (val !== undefined) {
      updatePayload[col] = val;
    }
  });

  // --- Save to SharePoint ---
  try {
    await sp.web.lists
      .getByTitle(listName)
      .items.getById(newRow.id)
      .update(updatePayload);

    setRows((prev) =>
      prev.map((r: any) => (r.id === newRow.id ? newRow : r))
    );

    return newRow;
  } catch (err: any) {
    console.error("Failed to update item", err);
    throw err;
  }
};


  // const handleAddNew = async () => {
  //   if (!listName) return;
  //   const payload: Record<string, any> = {};
  //   const editable = parseColumns(editableColsRaw);
  //   let missingFields: string[] = [];
  //   editable.forEach((col: string) => {
  //     if (col === 'ID' || col === 'Id') return;
  //     if (col === 'Active' && newItemValues[col] === undefined) {
  //       payload[col] = true;
  //       return;
  //     }
  //     if (col === 'Active') {
  //       if (newItemValues[col] !== undefined) {
  //         payload[col] = newItemValues[col];
  //       }
  //       return;
  //     }
  //     if (col === 'Interval') {
  //       const intervalValue = newItemValues[col];
  //       payload[col] = Array.isArray(intervalValue) ? JSON.stringify(intervalValue) : null;
  //       return;
  //     }
  //     if (col === 'WebsiteURL' && newItemValues[col]) {
  //       payload[col] = {
  //         WebURL: newItemValues[col].WebURL || newItemValues[col],
  //         Description: newItemValues[col].Description || newItemValues[col].WebURL || newItemValues[col]
  //       };
  //       return;
  //     }
  //     if (newItemValues[col] === undefined || newItemValues[col] === '') {
  //       missingFields.push(col);
  //     } else {
  //       payload[col] = newItemValues[col];
  //     }
  //   });
  //   if (missingFields.length > 0) {
  //     setError('Please fill required fields: ' + missingFields.join(', '));
  //     return;
  //   }

  //   let duplicate = false;
  //   let duplicateField = '';
  //   if (data && data.length > 0) {
  //     const websiteName = payload['WebURL'];
  //     const websiteURL = payload['WebsiteURL'];
  //     if (websiteName && data.some((item: any) => item['WebURL']?.toLowerCase() === websiteName.toLowerCase())) {
  //       duplicate = true;
  //       duplicateField = 'WebURL';
  //     } else if (websiteURL && data.some((item: any) => item['WebsiteURL']?.WebURL?.toLowerCase() === websiteURL.WebURL.toLowerCase())) {
  //       duplicate = true;
  //       duplicateField = 'WebsiteURL';
  //     }
  //   }

  //   if (duplicate) {
  //     setError('Duplicate value found for: ' + duplicateField);
  //     return;
  //   }

  //   try {
  //     setLoading(true);
  //     await sp.web.lists.getByTitle(listName).items.add(payload);
  //     await fetchListItems(
  //       listName,
  //       (listDetails &&
  //         ((listDetails.meta && listDetails.meta.Columns) ||
  //           listDetails.Columns)) ||
  //         'Title'
  //     );
  //     setShowAdd(false);
  //     setNewItemValues({});
  //     setError(null);
  //   } catch (err: any) {
  //     console.error('Failed to add item', err);
  //     setError(err?.message || String(err));
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // Utility: Clean text by trimming & converting multiple spaces to single
  const cleanText = (value: any) => {
    if (typeof value !== "string") return value;
    return value.trim().replace(/\s+/g, " ");
  };
/*
  const handleAddNew = async () => {
    if (!listName) return;

    const payload: Record<string, any> = {};
    const editable = parseColumns(editableColsRaw);

    editable.forEach((col: string) => {
      if (col === "ID" || col === "Id") return;

      const rawValue = newItemValues[col];
      const cleanedValue =
        typeof rawValue === "string" ? cleanText(rawValue) : rawValue;

            
        // ✅ Handle "Active" column
      // -------------------------
      if (col === "Active") {
        payload[col] = rawValue === undefined ? true : cleanedValue;
        return;
      }
      if (col === "WebURL" && rawValue) {
        // payload[col] = JSON.stringify({
        //   Description: cleanedValue,
        //   WebURL: cleanedValue,
        // });
  payload[col] = `'{Description:'${cleanedValue}'}'`;


      } else {
        payload[col] = rawValue;
      }
    });

    try {
      setLoading(true);
      await sp.web.lists.getByTitle(listName).items.add(payload);
      await fetchListItems(
        listName,
        (listDetails &&
          ((listDetails.meta && listDetails.meta.Columns) ||
            listDetails.Columns)) ||
          "Title"
      );
      setShowAdd(false);
      setNewItemValues({});
      setError(null);
    } catch (err: any) {
      console.error("Failed to add item", err);
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };
*/

/*
  const handleAddNew = async () => {
  if (!listName) return;

  const payload: Record<string, any> = {};
  const editable = parseColumns(editableColsRaw);

 editable.forEach((col) => {
  if (col === "ID" || col === "Id") return;
        if (newItemValues[col] !== undefined) payload[col] = newItemValues[col];


  const rawValue = newItemValues[col];
  const cleanedValue =
    typeof rawValue === "string" ? cleanText(rawValue) : rawValue;

  // Handle Active column
  if (col === "Active") {
    payload[col] = rawValue === undefined ? true : cleanedValue;
    return;
  }

  // Save URL field as a JSON object string
  if (( col === "WebURL") && rawValue) {
    payload[col] = JSON.stringify({
      Description: cleanedValue,
      Url: cleanedValue,
    });
    return;
  }

  // Avoid sending arrays to SP (convert arrays to JSON string)
  if (Array.isArray(rawValue)) {
    payload[col] = JSON.stringify(rawValue);
    return;
  }

  // Default assignment
  payload[col] = cleanedValue;
});



  try {
    setLoading(true);
    await sp.web.lists.getByTitle(listName).items.add(payload);
    await fetchListItems(
      listName,
      (listDetails &&
        ((listDetails.meta && listDetails.meta.Columns) ||
          listDetails.Columns)) ||
        "Title"
    );
    setShowAdd(false);
    setNewItemValues({});
    setError(null);
  } catch (err: any) {
    console.error("Failed to add item", err);
    setError(err?.message || String(err));
  } finally {
    setLoading(false);
  }
};

*/

/*
const handleAddNew = async () => {
  if (!listName) return;

  const payload: Record<string, any> = {};
  const editable = parseColumns(editableColsRaw);
  let missingFields: string[] = [];

  editable.forEach((col) => {
    if (col === "ID" || col === "Id") return;

    const rawValue = newItemValues[col];
    const cleanedValue =
      typeof rawValue === "string" ? cleanText(rawValue) : rawValue;

    // --- Active Column ---
    if (col === "Active") {
      payload[col] = rawValue === undefined ? true : cleanedValue;
      return;
    }

    // --- Interval Column ---
    if (col === "Interval") {
      payload[col] = Array.isArray(rawValue)
        ? JSON.stringify(rawValue)
        : null;
      return;
    }

    // --- WebURL Column (Multiline Text → stringify JSON) ---
    if (col === "WebURL" && rawValue) {
      const url = rawValue.WebURL || rawValue;
      payload[col] = JSON.stringify({
        WebURL: url,
        Description: rawValue.Description || url,
      });
      return;
    }

    // --- Missing Fields ---
    if (rawValue === undefined || rawValue === "") {
      missingFields.push(col);
      return;
    }

    // --- Array Values ---
    if (Array.isArray(rawValue)) {
      payload[col] = JSON.stringify(rawValue);
      return;
    }

    payload[col] = cleanedValue;
  });

  // --- Missing field error ---
  if (missingFields.length > 0) {
    setError("Please fill required fields: " + missingFields.join(", "));
    return;
  }

  // -------------------------------
  //      DUPLICATE CHECK LOGIC
  // -------------------------------
  let duplicate = false;
  let duplicateField = "";

  if (data && data.length > 0) {
    const newWebURLObj = JSON.parse(payload["WebURL"]); // "{...}" → object
    const newURL = newWebURLObj.WebURL.toLowerCase();

    if (
      data.some((item: any) => {
        if (!item.WebURL) return false;
        try {
          const oldObj = JSON.parse(item.WebURL);
          return oldObj.WebURL?.toLowerCase() === newURL;
        } catch {
          return false;
        }
      })
    ) {
      duplicate = true;
      duplicateField = "WebURL";
    }
  }

  if (duplicate) {
    setError("Duplicate value found for: " + duplicateField);
    return;
  }

  // --- Insert Data ---
  try {
    setLoading(true);

    await sp.web.lists.getByTitle(listName).items.add(payload);

    await fetchListItems(
      listName,
      (listDetails &&
        ((listDetails.meta && listDetails.meta.Columns) ||
          listDetails.Columns)) ||
        "Title"
    );

    setShowAdd(false);
    setNewItemValues({});
    setError(null);
  } catch (err: any) {
    console.error("Failed to add item", err);
    setError(err?.message || String(err));
  } finally {
    setLoading(false);
  }
};*/

const handleAddNew = async () => {
  if (!listName) return;

  const payload: Record<string, any> = {};
  const editable = parseColumns(editableColsRaw);
  let missingFields: string[] = [];

  editable.forEach((col) => {
    if (col === "ID" || col === "Id") return;

    const rawValue = newItemValues[col];
    const cleanedValue =
      typeof rawValue === "string" ? cleanText(rawValue) : rawValue;

    // --- Active Column ---
    if (col === "Active") {
      payload[col] = rawValue === undefined ? true : cleanedValue;
      return;
    }

    // --- Interval Column ---
    if (col === "Interval") {
      payload[col] = Array.isArray(rawValue)
        ? JSON.stringify(rawValue)
        : null;
      return;
    }

    // --- WebURL Column (multiline text → store JSON string) ---
    if (col === "WebURL" && rawValue) {
      const url = rawValue.WebURL || rawValue;

      payload[col] = JSON.stringify({
        WebURL: url,
        Description: rawValue.Description || url,
      });

      return;
    }

    // --- Missing required fields ---
    if (rawValue === undefined || rawValue === "") {
      missingFields.push(col);
      return;
    }

    // --- Arrays ---
    if (Array.isArray(rawValue)) {
      payload[col] = JSON.stringify(rawValue);
      return;
    }

    payload[col] = cleanedValue;
  });

  // --- Missing field error ---
  if (missingFields.length > 0) {
    setError("Please fill required fields: " + missingFields.join(", "));
    return;
  }

  // -------------------------------
  //          DUPLICATE CHECK
  // -------------------------------

  let duplicate = false;
  let duplicateField = "";

  if (data && data.length > 0) {

    // -----------------------
    // 1️⃣ Duplicate WebsiteName
    // -----------------------
    if (payload["WebsiteName"]) {
      const name = payload["WebsiteName"].toLowerCase();

      if (
        data.some(
          (item: any) =>
            item.WebsiteName?.toLowerCase() === name
        )
      ) {
        duplicate = true;
        duplicateField = "WebsiteName";
      }
    }

    // -----------------------
    // 2️⃣ Duplicate WebURL
    // -----------------------
    if (!duplicate && payload["WebURL"]) {
      const newObj = JSON.parse(payload["WebURL"]);
      const newURL = newObj.WebURL.toLowerCase();

      const urlExists = data.some((item: any) => {
        if (!item.WebURL) return false;

        try {
          const oldObj = JSON.parse(item.WebURL);
          return oldObj.WebURL?.toLowerCase() === newURL;
        } catch {
          return false;
        }
      });

      if (urlExists) {
        duplicate = true;
        duplicateField = "WebURL";
      }
    }
  }

  if (duplicate) {
    setError("Duplicate value found for: " + duplicateField);
    return;
  }

  // -----------------------------
  //     INSERT ITEM IN SP
  // -----------------------------
  try {
    setLoading(true);

    await sp.web.lists.getByTitle(listName).items.add(payload);

    await fetchListItems(
      listName,
      (listDetails &&
        ((listDetails.meta && listDetails.meta.Columns) ||
          listDetails.Columns)) ||
        "Title"
    );

    setShowAdd(false);
    setNewItemValues({});
    setError(null);

  } catch (err: any) {
    console.error("Failed to add item", err);
    setError(err?.message || String(err));
  } finally {
    setLoading(false);
  }
};



  const FREQUENCY_OPTIONS = ["Day", "TwiceDay", "Week", "Month"];
  const WEEK_OPTIONS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const MONTH_OPTIONS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const renderFrequencyTypeField = () => (
    <div className="ldg-form-group">
      <label className="ldg-form-label">Frequency Type</label>
      <select
        className="ldg-form-input"
        value={newItemValues.FrequencyType || ""}
        onChange={(e) => {
          const newFrequencyType = e.target.value;
          setNewItemValues((prev) => ({
            ...prev,
            FrequencyType: newFrequencyType,
            Interval: [], // Clear Interval when Frequency Type changes
          }));
        }}
      >
        <option value="">Select Frequency Type</option>
        {FREQUENCY_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  const MenuProps = {
    PaperProps: {
      style: {
        maxHeight: 48 * 4.5 + 8,
        width: 250,
      },
    },
  };

  const renderMultiSelectField = (
    options: string[],
    label: string,
    selectedValues: string[],
    onChange: (value: string[]) => void
  ) => (
    <FormControl fullWidth>
      <InputLabel>{label}</InputLabel>
      <Select
        multiple
        value={selectedValues}
        onChange={(e) => {
          const value = e.target.value;
          onChange(typeof value === "string" ? value.split(",") : value);
        }}
        input={<OutlinedInput label={label} />}
        renderValue={(selected) =>
          selected.length > 0 ? selected.join(", ") : `Select ${label}`
        }
        MenuProps={MenuProps}
      >
        {options.map((option) => (
          <MenuItem key={option} value={option}>
            <Checkbox checked={selectedValues.indexOf(option) !== -1} />
            <ListItemText primary={option} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );

  const renderIntervalField = () => {
    if (newItemValues.FrequencyType === "Week") {
      return renderMultiSelectField(
        WEEK_OPTIONS,
        "Weekdays",
        newItemValues.Interval || [],
        (value) => setNewItemValues((prev) => ({ ...prev, Interval: value }))
      );
    }

    if (newItemValues.FrequencyType === "Month") {
      return renderMultiSelectField(
        MONTH_OPTIONS,
        "Months",
        newItemValues.Interval || [],
        (value) => setNewItemValues((prev) => ({ ...prev, Interval: value }))
      );
    }

    return null;
  };

  const renderEditIntervalField = (key: string) => {
    if (!editItemValues) return null;

    if (editItemValues.FrequencyType === "Week") {
      return renderMultiSelectField(
        WEEK_OPTIONS,
        "Weekdays",
        editItemValues[key] || [],
        (value) => setEditItemValues((prev) => ({ ...prev, [key]: value }))
      );
    }

    if (editItemValues.FrequencyType === "Month") {
      return renderMultiSelectField(
        MONTH_OPTIONS,
        "Months",
        editItemValues[key] || [],
        (value) => setEditItemValues((prev) => ({ ...prev, [key]: value }))
      );
    }

    return null;
  };

  // Ensure Interval data is set if it exists when editing an item, and log the data when the edit button is clicked.
  const handleEditClick = (row: any) => {
    console.log("Editing row:", row); // Log the data when the edit button is clicked

    setEditItemValues({
      ...row,
      Interval: row.Interval
        ? Array.isArray(row.Interval)
          ? row.Interval
          : JSON.parse(row.Interval)
        : [], // Parse Interval if it exists
    });
    setShowEdit(true);
  };

/*
  const renderEditHyperlinkField = (key: string) => {
    if (!editItemValues) return null;
    const value = editItemValues[key];
    return (
      <div key={key} className="ldg-form-group">
        <label className="ldg-form-label">{key}</label>
        <input
          className="ldg-form-input"
          type="text"
          value={value?.WebURL || ""}
          disabled
        />
        
      </div>
    );
  };*/

  const renderEditHyperlinkField = (key: string) => {
  if (!editItemValues) return null;

  let rawValue = editItemValues[key];
  let displayValue = "";

  try {
    // Case 1: Stored as JSON string
    if (typeof rawValue === "string") {
      const parsed = JSON.parse(rawValue);
      displayValue = parsed.Url || parsed.Description || rawValue;
    }
    // Case 2: Already parsed object
    else if (typeof rawValue === "object" && rawValue !== null) {
      displayValue = rawValue.Url || rawValue.Description || "";
    }
    // Case 3: Plain string URL directly stored
    else {
      displayValue = rawValue || "";
    }
  } catch {
    // If JSON.parse fails, treat it as plain string
    displayValue = rawValue || "";
  }

  return (
    <div key={key} className="ldg-form-group">
      <label className="ldg-form-label">{key}</label>

      <input
        className="ldg-form-input"
        type="text"
        value={displayValue}
        disabled
      />
    </div>
  );
};

  return (
    <div className="ldg-container">
      <div className="ldg-header">
        <div
          className="ldg-title"
          style={{ display: "flex", alignItems: "center", gap: 12 }}
        >
          <button
            className="ldg-btn-back"
            style={{
              background: "none",
              border: "none",
              color: "#0A5691",
              fontSize: 20,
              marginRight: 8,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              padding: 0,
            }}
            onClick={() => props?.onBack && props.onBack()}
            title="Back"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
          <div className="ldg-title-icon">
            <FontAwesomeIcon icon={faDatabase} />
          </div>
          <div className="ldg-title-text">
            <h3>{listDetails?.meta?.Label || listName}</h3>
            <p>{data ? `${data.length} items` : "Loading..."}</p>
          </div>
        </div>
        <div>
          {/* {parseColumns(editableColsRaw).length > 0 && listName !== 'Master - Website' && (
            <button className="ldg-btn ldg-btn-primary" onClick={() => setShowAdd(true)}>
              <FontAwesomeIcon icon={faPlus} />
              Add New
            </button>
          )} */}
          <button
            className="ldg-btn ldg-btn-primary"
            onClick={() => setShowAdd(true)}
          >
            <FontAwesomeIcon icon={faPlus} />
            Add New
          </button>
        </div>
      </div>

      {error && <div className="ldg-error">{error}</div>}

      {loading ? (
        <div className="ldg-loading">
          <div className="ldg-spinner" />
          <div>Loading data...</div>
        </div>
      ) : (
        <div style={{ height: 380, width: "100%" }}>
          <DataGrid
            rows={rows}
            columns={columns}
            processRowUpdate={async (r) => {
              if (parseColumns(editableColsRaw).length === 0) return r;
              return processRowUpdate(r);
            }}
            pageSizeOptions={[5, 10, 25, 50, 100]}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 5 },
              },
            }}
          />
        </div>
      )}

      {showAdd && (
        <div className="ldg-modal-overlay">
          <div className="ldg-modal" style={{ position: "relative" }}>
            {loading && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: "100%",
                  height: "100%",
                  background: "rgba(255,255,255,0.7)",
                  zIndex: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "16px",
                }}
              >
                <div className="ldg-spinner" />
              </div>
            )}
            <div className="ldg-modal-header">
              <h5>Add New Item to {listDetails?.meta?.Label || listName}</h5>
              <button
                className="ldg-modal-close"
                onClick={() => {
                  setShowAdd(false);
                  setError(null);
                  setNewItemValues({});
                }}
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
            <div className="ldg-modal-body">
              {error && (
                <div className="ldg-error" style={{ marginBottom: 16 }}>
                  {error}
                </div>
              )}
              {parseColumns(editableColsRaw).map((col: string) => {
                if (col === "ID" || col === "Id") return null;
                if (
                  listName === "Master - Website" &&
                  col === "FrequencyType"
                ) {
                  return renderFrequencyTypeField();
                }
                if (listName === "Master - Website" && col === "Interval") {
                  return renderIntervalField();
                }
                return (
                  <div key={col} className="ldg-form-group">
                    <label className="ldg-form-label">{col}</label>
                    {col === "Active" ? (
                      <Toggle
                        checked={
                          newItemValues[col] !== undefined
                            ? newItemValues[col]
                            : true
                        }
                        onChange={(_, checked) =>
                          setNewItemValues((s) => ({ ...s, [col]: checked }))
                        }
                      />
                    ) : (
                      <input
                        className="ldg-form-input"
                        value={newItemValues[col] || ""}
                        onChange={(e) =>
                          setNewItemValues((s) => ({
                            ...s,
                            [col]: e.target.value,
                          }))
                        }
                        placeholder={`Enter ${col}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="ldg-modal-footer">
              <button
                className="ldg-btn ldg-btn-secondary"
                onClick={() => {
                  setShowAdd(false);
                  setError(null);
                  setNewItemValues({});
                }}
              >
                <FontAwesomeIcon icon={faTimes} />
                Cancel
              </button>
              <button
                className="ldg-btn ldg-btn-primary"
                onClick={() => handleAddNew()}
              >
                <FontAwesomeIcon icon={faSave} />
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {showEdit && editItemValues && (
        <div className="ldg-modal-overlay">
          <div className="ldg-modal" style={{ position: "relative" }}>
            <div className="ldg-modal-header">
              <h5>Edit Item</h5>
              <button
                className="ldg-modal-close"
                onClick={() => {
                  setShowEdit(false);
                  setEditItemValues(null);
                }}
              >
                ✖
              </button>
            </div>
            <div className="ldg-modal-body">
              {Object.keys(editItemValues).map((key) => {
                // Skip rendering the 'id' field or '__raw' field
                if (key === "id" || key === "__raw") return null;

                // Skip rendering the 'ID' field if the listName is 'Master - Website'
                if (listName === "Master - Website" && key === "ID") return null;

                if (key === "FrequencyType") {
                  return (
                    <div key={key} className="ldg-form-group">
                      <label className="ldg-form-label">{key}</label>
                      <select
                        className="ldg-form-input"
                        value={editItemValues[key] || ""}
                        onChange={(e) => {
                          const newFrequencyType = e.target.value;
                          setEditItemValues((prev) => ({
                            ...prev,
                            FrequencyType: newFrequencyType,
                            Interval: [], // Clear Interval when Frequency Type changes
                          }));
                        }}
                      >
                        <option value="">Select Frequency Type</option>
                        {FREQUENCY_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (key === "Interval") {
                  return renderEditIntervalField(key);
                }

                if (key === "Active") {
                  return (
                    <div key={key} className="ldg-form-group">
                      <label className="ldg-form-label">{key}</label>
                      <Toggle
                        checked={editItemValues[key] === true}
                        onChange={(_, checked) => {
                          setEditItemValues((prev) => ({
                            ...prev,
                            [key]: checked,
                          }));
                        }}
                      />
                    </div>
                  );
                }

                if (key === "WebURL") {
                  return renderEditHyperlinkField(key);
                }

                return (
                  <div key={key} className="ldg-form-group">
                    <label className="ldg-form-label">{key}</label>
                    <input
                      className="ldg-form-input"
                      type="text"
                      value={editItemValues[key] || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setEditItemValues((prev) => ({
                          ...prev,
                          [key]: value,
                        }));
                      }}
                      disabled={key === "WebURL" || key === "WebsiteName"} // Disable 'WebURL' and 'WebURL'
                    />
                  </div>
                );
              })}
            </div>
            <div className="ldg-modal-footer">
              <button
                className="ldg-btn ldg-btn-secondary"
                onClick={() => {
                  setShowEdit(false);
                  setEditItemValues(null);
                }}
              >
                Cancel
              </button>
              <button
                className="ldg-btn ldg-btn-primary"
                onClick={async () => {
                  // Show updating state
                  setLoading(true);
                  try {
                    // Update the data in the list
                    // const updatedRow = { ...editItemValues };

                    // Ensure that the listName is a string before calling the update method.
                    if (!listName) {
                      throw new Error(
                        "List name is required to update the item."
                      );
                    }
                    // Update the logic to avoid updating the `id` field and ensure other fields are updated based on the `id`.
                    const updatePayload: Record<string, any> = {};
                    const editable = parseColumns(editableColsRaw);
                    editable.forEach((col: string) => {
                      if (col === "ID" || col === "Id") return; // Skip updating the `id` field
                      const val =
                        editItemValues[col] !== undefined
                          ? editItemValues[col]
                          : editItemValues[col.toLowerCase()];

                      // Ensure "Interval" column is saved as JSON string or null
                      if (col === "Interval") {
                        updatePayload[col] = Array.isArray(val)
                          ? JSON.stringify(val)
                          : null;
                      } else if (val !== undefined) {
                        updatePayload[col] = val;
                      }
                    });

                    try {
                      if (!listName) {
                        throw new Error(
                          "List name is required to update the item."
                        );
                      }
                      await sp.web.lists
                        .getByTitle(listName)
                        .items.getById(editItemValues.id)
                        .update(updatePayload);
                      setRows((prev) =>
                        prev.map((row) =>
                          row.id === editItemValues.id
                            ? { ...row, ...updatePayload }
                            : row
                        )
                      );
                      setShowEdit(false);
                      setEditItemValues(null);
                    } catch (err) {
                      console.error("Failed to update item", err);
                    } finally {
                      setLoading(false);
                    }
                  } catch (err) {
                    console.error("Failed to update item", err);
                  } finally {
                    setLoading(false);
                  }
                }}
              >
                {loading ? "Updating..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
