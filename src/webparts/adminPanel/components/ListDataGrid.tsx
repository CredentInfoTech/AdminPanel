/*eslint-disable @typescript-eslint/no-explicit-any */
/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/no-use-before-define */
/*eslint-disable  @typescript-eslint/explicit-function-return-type */
/*eslint-disable prefer-const */
import * as React from 'react';
import { useEffect, useState } from 'react';
import { DataGrid, GridColDef, GridRowsProp } from '@mui/x-data-grid';
import { Toggle } from '@fluentui/react/lib/Toggle';
import '@pnp/sp/webs';
import '@pnp/sp/lists';
import '@pnp/sp/items';
import '@pnp/sp/fields';
import { sp } from '@pnp/sp/presets/all';

export interface IListDataGridProps {
  props: any;
  listName?: string;
  listDetails?: any;
}

export const ListDataGrid: React.FC<IListDataGridProps> = ({ props, listName, listDetails }) => {
//   console.log('ListDataGrid props:', props, 'listName:', listName, 'listDetails:', listDetails);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any[] | null>(null);
  const [rows, setRows] = useState<GridRowsProp>([]);
  const [columns, setColumns] = useState<GridColDef[]>([]);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [newItemValues, setNewItemValues] = useState<Record<string, any>>({});

  // Helper: parse comma-separated Columns string into array for select
  const parseColumns = (cols: any) => {
    if (!cols) return ['Title'];
    if (Array.isArray(cols)) return cols;
    if (typeof cols === 'string') {
      return cols.split(',').map((c) => c.trim()).filter((c) => c.length > 0);
    }
    return ['Title'];
  };

  // Fetch list items (Types / List cases)
  const fetchListItems = async (listTitle: string, columns: any) => {
    try {
      setLoading(true);
      setError(null);
      const selectCols = parseColumns(columns);
      // ensure at least Title is selected
      const selectStr = selectCols.join(',');
      const items = await sp.web.lists.getByTitle(listTitle).items.select(selectStr).get();
      setData(items || []);
    } catch (err: any) {
      console.error('Error fetching list items', err);
      setError(err?.message || String(err));
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch group details (Group case) - attempts to find site group by title
  const fetchGroupDetail = async (groupName: string) => {
    try {
      setLoading(true);
      setError(null);
      // filter site groups by Title matching the provided name
      const groups: any[] = await sp.web.siteGroups.filter(`Title eq '${groupName.replace(/'/g, "''")}'`).get();
      if (!groups || groups.length === 0) {
        setData([]);
        return;
      }
      // if found, also try to fetch users in the group
      const group = groups[0];
      // Attempt to get users for the group id
      let users: any[] = [];
      try {
        users = await sp.web.siteGroups.getById(group.Id).users.get();
      } catch (uErr) {
        // ignore user fetch failure
        console.warn('Could not fetch users for group', uErr);
      }
      setData([{ ...group, users }]);
    } catch (err: any) {
      console.error('Error fetching group details', err);
      setError(err?.message || String(err));
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // Decide what to fetch when the selected list changes
  useEffect(() => {
    if (!listName || !listDetails) return;

    // Determine the 'type' of this nav item. Different masters may use Types, Type or other fields.
    const typeField = (listDetails.meta && (listDetails.meta.Types || listDetails.meta.Type)) || listDetails.Types || listDetails.Type || listDetails.typeName || '';
    const columnsField = (listDetails.meta && (listDetails.meta.Columns || listDetails.meta.EditableColumns)) || listDetails.Columns || listDetails.EditableColumns || '';

    const typeNormalized = (typeField || '').toString();

    // Treat several synonyms as list-like (user asked: 'Types' -> get list)
  const listLike = ['Types', 'List', 'Lists', 'Type', 'TypesList'];
  const isListCase = listLike.indexOf(typeNormalized) !== -1;
    const isGroupCase = typeNormalized === 'Group';

    if (isListCase) {
      // assume listName is the target list title
      fetchListItems(listName, columnsField || 'Title');
    } else if (isGroupCase) {
      fetchGroupDetail(listName);
    } else {
      // fallback: try list fetch first, then group
      fetchListItems(listName, columnsField || 'Title').catch(() => fetchGroupDetail(listName));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listName, listDetails]);

  // Build grid columns & rows when `data` changes
  useEffect(() => {
    if (!data) {
      setRows([]);
      setColumns([]);
      return;
    }

    const sample = data[0] || {};

    const editableColsRaw = (listDetails && ((listDetails.meta && listDetails.meta.EditableColumns) || listDetails.EditableColumns)) || '';
    const editableCols = parseColumns(editableColsRaw).map((c: string) => c);

    const columnsField = (listDetails && ((listDetails.meta && listDetails.meta.Columns) || listDetails.Columns)) || '';
    let colNames = parseColumns(columnsField);
    if (!colNames || colNames.length === 0) {
      colNames = Object.keys(sample).filter((k) => k !== 'raw');
    }

    if (colNames.indexOf('ID') === -1 && colNames.indexOf('Id') === -1) {
      colNames = ['ID', ...colNames];
    }

    const gridCols: GridColDef[] = colNames.map((c: string) => {
      const field = c === 'ID' || c === 'Id' ? 'id' : c;
      const isActive = field === 'Active';
      
      return {
        field,
        headerName: c,
        width: 160,
        editable: editableCols.indexOf(c) !== -1 && field !== 'id',
        renderCell: isActive ? (params) => (
          <Toggle
            checked={params.value === true}
            onChange={(_, checked) => {
              const newRow = { ...params.row, Active: checked };
              processRowUpdate(newRow);
            }}
          />
        ) : undefined,
        type: isActive ? 'boolean' : undefined
      } as GridColDef;
    });

    // gridCols.push({ 
    //     field: '__actions', headerName: 'Actions', width: 140, sortable: false, filterable: false, renderCell: (params) => {
    //   return (
    //     <div style={{ display: 'flex', gap: 6 }}>
    //       {editableCols.length > 0 && <button className="btn btn-sm btn-outline-primary" onClick={(e) => { e.stopPropagation(); alert('Use inline edit: double-click the cell to edit.'); }}>Edit</button>}
    //     </div>
    //   );
    // }} as GridColDef);

    const gridRows: any[] = data.map((item: any, idx: number) => {
      const id = item.Id || item.ID || item.id || idx;
      const row: any = { id };
      colNames.forEach((c: string) => {
        if (c === 'ID' || c === 'Id') return;
        row[c] = item[c] !== undefined ? item[c] : (item[c.toLowerCase()] !== undefined ? item[c.toLowerCase()] : '');
      });
      row.__raw = item;
      return row;
    });

    setColumns(gridCols);
    setRows(gridRows as GridRowsProp);
  }, [data, listDetails]);

  const editableColsRaw = (listDetails && ((listDetails.meta && listDetails.meta.EditableColumns) || listDetails.EditableColumns)) || '';

  const processRowUpdate = async (newRow: any) => {
    if (!listName) throw new Error('No list selected');
    const updatePayload: Record<string, any> = {};
    const editable = parseColumns(editableColsRaw);
    editable.forEach((col: string) => {
      if (col === 'ID' || col === 'Id') return;
      const val = newRow[col] !== undefined ? newRow[col] : newRow[col.toLowerCase()];
      if (val !== undefined) updatePayload[col] = val;
    });

    try {
      await sp.web.lists.getByTitle(listName).items.getById(newRow.id).update(updatePayload);
      setRows((prev) => prev.map((r:any) => (r.id === newRow.id ? newRow : r)));
      return newRow;
    } catch (err:any) {
      console.error('Failed to update item', err);
      throw err;
    }
  };

  const handleAddNew = async () => {
    if (!listName) return;
    const payload: Record<string, any> = {};
    const editable = parseColumns(editableColsRaw);
    // Validation: check required fields
    let missingFields: string[] = [];
    editable.forEach((col: string) => {
      if (col === 'ID' || col === 'Id') return;
      if (col === 'Active' && newItemValues[col] === undefined) {
        payload[col] = true; // default Active to true
        return;
      }
      if (col === 'Active') {
        // skip Active in required validation
        if (newItemValues[col] !== undefined) {
          payload[col] = newItemValues[col];
        }
        return;
      }
      if (newItemValues[col] === undefined || newItemValues[col] === '') {
        missingFields.push(col);
      } else {
        payload[col] = newItemValues[col];
      }
    });
    if (missingFields.length > 0) {
      setError('Please fill required fields: ' + missingFields.join(', '));
      return;
    }
    // Duplicate check: skip 'Active' field
    let duplicate = false;
    let duplicateField = '';
    if (data && data.length > 0) {
      for (let i = 0; i < editable.length; i++) {
        const col = editable[i];
        if (col === 'ID' || col === 'Id' || col === 'Active') continue;
        const value = payload[col];
        if (value !== undefined && value !== '') {
          if (data.some((item: any) => item[col] === value)) {
            duplicate = true;
            duplicateField = col;
            break;
          }
        }
      }
    }
    if (duplicate) {
      setError('Duplicate value found for field: ' + duplicateField);
      return;
    }
    try {
      setLoading(true);
      await sp.web.lists.getByTitle(listName).items.add(payload);
      await fetchListItems(listName, (listDetails && ((listDetails.meta && listDetails.meta.Columns) || listDetails.Columns)) || 'Title');
      setShowAdd(false);
      setNewItemValues({});
      setError(null);
    } catch (err:any) {
      console.error('Failed to add item', err);
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
  <div style={{ height: 600, width: '100%', maxWidth: 1100, minWidth: 320 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        {/* <div style={{ fontSize: 13, color: '#444' }}>
          <strong>Selected List:</strong> {listName}
        </div> */}
        <div>
          {parseColumns(editableColsRaw).length > 0 && listName !== 'Master - Website' && (
            <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)} style={{ marginRight: 8 }}>Add</button>
          )}
        </div>
      </div>

      {loading && <div style={{ color: '#666' }}>Loading...</div>}
      {error && <div style={{ color: 'red' }}>Error: {error}</div>}

      <div style={{ height: 460, width: '100%', maxWidth: 1100, minWidth: 320 }}>
        <DataGrid
          rows={rows}
          columns={columns}
          processRowUpdate={async (r) => {
            if (parseColumns(editableColsRaw).length === 0) return r;
            return processRowUpdate(r);
          }}
          sx={{
            width: '100%',
            maxWidth: 1100,
            minWidth: 320,
            margin: 0,
          }}
        />
      </div>

      {/* Add dialog (simple) */}
      {showAdd && (
        <div style={{ position: 'fixed', left: 0, top: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#fff', padding: 16, borderRadius: 8, width: 480, maxWidth: '90%' }}>
            <h5>Add new item to {listDetails.meta.Label}</h5>
            <div style={{ color: 'red', minHeight: 18, marginBottom: 8 }}>{error}</div>
            <div style={{ maxHeight: 340, overflow: 'auto' }}>
              {parseColumns(editableColsRaw).map((col: string) => {
                if (col === 'ID' || col === 'Id') return null;
                return (
                  <div key={col} style={{ marginBottom: 8 }}>
                    <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>{col}</label>
                    {col === 'Active' ? (
                      <Toggle
                        checked={newItemValues[col] !== undefined ? newItemValues[col] : true}
                        onChange={(_, checked) => setNewItemValues((s) => ({ ...s, [col]: checked }))}
                      />
                    ) : (
                      <input className="form-control" value={newItemValues[col] || ''} onChange={(e) => setNewItemValues((s) => ({ ...s, [col]: e.target.value }))} />
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary btn-sm" onClick={() => handleAddNew()}>Save</button>
            </div>
          </div>
        </div>
      )}

      {/* {listDetails && (
        <div style={{ marginTop: 12, fontSize: 13, color: '#444' }}>
          <strong>Selected List Details:</strong>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{JSON.stringify(listDetails.meta || listDetails, null, 2)}</pre>
        </div>
      )} */}
    </div>
  );
};