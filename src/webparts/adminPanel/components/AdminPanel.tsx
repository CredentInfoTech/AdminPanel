/*eslint-disable @typescript-eslint/explicit-function-return-type */
/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/no-explicit-any */
/*eslint-disable  prefer-const */
import * as React from "react";
import { useState, useEffect } from "react";
import type { IAdminPanelProps } from "./IAdminPanelProps";
import { sp } from "@pnp/sp/presets/all";
import { ListDataGrid } from "./ListDataGrid";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { GroupManager } from "./GroupManager";

// (Previously there was sample user/demo data here; removed because we're showing a lists grid by default.)

export function AdminPanel(props: IAdminPanelProps): React.ReactElement {
  console.log("AdminPanel props:", props);

  // sample user/demo state removed; this panel focuses on lists
  const [selectedList, setSelectedList] = useState<any | null>(null);
  const masterList = "Master - Lists";
  const partnershipAdmin = "Jhpiego-Partnership-Admin";
  const partnershipSuperAdmin = "Jhpiego-Partnership-SuperAdmin";
  const fundingAdmin = "Jhpiego-Funding-Admin";
  const fundingSuperAdmin = "Jhpiego-Funding-SuperAdmin";
  type NavItem = { label: string; value: string; url?: string; meta?: any };
  type NavType = { typeName: string; items: NavItem[] };
  type NavApp = { application: string; types: NavType[] };

  // data shown in the navbar after applying role-based filtering
  const [visibleNavData, setVisibleNavData] = useState<NavApp[]>([]);
  const [expandedApps, setExpandedApps] = useState<Record<string, boolean>>({});
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<{
    application: string;
    typeName: string;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [noAccess, setNoAccess] = useState<boolean>(false);

  useEffect(() => {
    // Inject Bootstrap CSS once so we can use Bootstrap classes quickly for the demo view
    const id = "adminpanel-bootstrap-css";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/css/bootstrap.min.css";
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    }
    // Inject small sidebar stylesheet to match the compact purple design (visual only)
    const styleId = "adminpanel-sidebar-css";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.innerHTML = `
  /* Sidebar container */
  .ap-sidebar { width: 220px; min-width:220px; background: #fff; border-right: 1px solid #f0edf6; padding-top:18px; box-sizing: border-box; }

        /* Each top-level row */
        .ap-sidebar .ap-item { display:flex; align-items:center; justify-content:space-between; padding:10px 10px; color:#6b5aa6; font-weight:600; font-size:13px; cursor: pointer; border-radius:8px; transition: background .12s, color .12s; }
  .ap-sidebar .ap-item .label { color:#6b5aa6; opacity:0.97; font-size:14px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:140px; }

        /* Small icon on the right inside a subtle rounded box */
  .ap-sidebar .ap-item .icon { color:#7b59b7; font-size:16px; margin-left:8px; background:#fbf7ff; padding:8px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; width:42px; height:42px; }

        /* Hover and active states */
        .ap-sidebar .ap-item:hover { background:#faf5ff; color:#4a2d8a; }
        .ap-sidebar .ap-item.active { background:#efe7ff; color:#3b2a63; }

        .ap-sidebar .ap-section { margin-bottom:8px; }
        .ap-sidebar .ap-sublist { background:transparent; padding-left:6px; }

        /* Type row inside expanded app */
        .ap-sidebar .ap-typename { font-size:12px; padding:8px 8px; color:#6b5aa6; font-weight:700; display:flex; justify-content:space-between; align-items:center; border-radius:6px; }
        .ap-sidebar .ap-typename:hover { background:#fbf7ff; }

        /* Links for Titles/Labels */
        .ap-sidebar a.ap-link { display:block; padding:6px 10px; color:#4a3b66; text-decoration:none; font-size:12px; border-radius:6px; margin:4px 6px; }
        .ap-sidebar a.ap-link:hover { background:#f7f4fb; color:#3b2a63; }

        .ap-badge { background:#efe7ff; color:#6b5aa6; padding:6px 8px; border-radius:8px; font-size:12px; }

        /* Small helper for the navigation header */
        .ap-sidebar .ap-header { padding:6px 10px; color:#b89be6; font-size:12px; font-weight:700; }
        /* Dashboard metric cards */
        .ap-metrics { display:flex; gap:16px; margin-bottom:18px; }
        .ap-metric { flex:1; background:#fff; border-radius:8px; padding:18px; box-shadow:0 1px 2px rgba(0,0,0,0.04); border:1px solid #f0edf6; }
        .ap-metric .value { font-size:20px; font-weight:800; color:#222; }
        .ap-metric .label { font-size:12px; color:#7b7b7b; margin-top:6px; }
        .ap-metric .delta { float:right; font-size:12px; padding:6px 8px; border-radius:8px; background:#eef7ff; color:#2a76d6; font-weight:700; }

        /* Charts layout */
        .ap-charts { display:flex; gap:18px; margin-bottom:18px; }
        .ap-chart-large { flex:2; background:#fff; border-radius:8px; padding:18px; border:1px solid #f0edf6; }
        .ap-chart-side { flex:1; background:#fff; border-radius:8px; padding:18px; border:1px solid #f0edf6; }
        .ap-chart-title { font-size:14px; font-weight:700; color:#333; margin-bottom:8px; }
        /* Simple area-chart placeholder styles */
        .ap-area { height:220px; background:linear-gradient(180deg, rgba(90,150,255,0.12), rgba(90,150,255,0.02)); border-radius:6px; position:relative; overflow:hidden; }
        .ap-area svg { position:absolute; inset:0; width:100%; height:100%; }
        .ap-barlist { display:flex; align-items:flex-end; gap:8px; height:160px; }
        .ap-bar { width:18%; background:#6be3ce; border-radius:6px 6px 3px 3px; }
        .ap-weekdays { display:flex; justify-content:space-between; font-size:11px; color:#999; margin-top:8px; }
      `;
      document.head.appendChild(style);
    }
  }, []);

  // no local demo user pagination in the lists view

  React.useEffect(() => {
    const getMasterdata = async () => {
      setLoading(true);
      setNoAccess(false);
      try {
        const masterData: any[] = await sp.web.lists
          .getByTitle(masterList)
          .items.select(
            "Title,Label,Description,Columns,EditableColumns,Application,Types"
          )
          .get();

        // ...existing code...

        // Group by Application -> Types -> items (capture item meta)
        const appMap: Record<string, Record<string, NavItem[]>> = {};
        masterData.forEach((item: any) => {
          const app = (item.Application || "Other").toString();
          const type = (item.Types || item.Type || "General").toString();
          const label = (item.Label || item.Title || "").toString();
          const value = (item.Title || item.Label || label).toString();
          const url = (item.Url || "").toString();
          const meta = {
            Columns: item.Columns,
            EditableColumns: item.EditableColumns,
            Description: item.Description,
            Label: item.Label,
            Title: item.Title,
            Application: item.Application,
            Types: item.Types,
            Url: item.Url,
            raw: item,
          };

          if (!appMap[app]) appMap[app] = {};
          if (!appMap[app][type]) appMap[app][type] = [];

          // keep unique by value
          if (!appMap[app][type].some((i) => i.value === value)) {
            appMap[app][type].push({ label: label || value, value, url, meta });
          }
        });

        let nav: NavApp[] = Object.keys(appMap).map((appName) => ({
          application: appName,
          types: Object.keys(appMap[appName]).map((typeName) => ({
            typeName,
            items: appMap[appName][typeName],
          })),
        }));

        // ...existing code...

        // Ensure a static Partnership -> List -> TypeOfRelationship entry exists
        const partnershipAppName = "Partnership";
        const partnershipType = "List";
        const partnershipValue = "TypeOfRelationship";
        const partnershipLabel = "Type of Relationship";
        const partnershipMeta = {
          Application: partnershipAppName,
          Columns: "ID,Title",
          Description: null,
          EditableColumns: "Title",
          Label: partnershipLabel,
          Title: partnershipValue,
          Types: partnershipType,
        };

        // ...existing code...

        // create a shallow copy and add if missing
        const navWithPartnership = nav.slice();
        let existingApp: NavApp | undefined;
        for (let i = 0; i < navWithPartnership.length; i++) {
          if (navWithPartnership[i].application === partnershipAppName) {
            existingApp = navWithPartnership[i];
            break;
          }
        }
        if (!existingApp) {
          navWithPartnership.push({
            application: partnershipAppName,
            types: [
              {
                typeName: partnershipType,
                items: [
                  {
                    label: partnershipLabel,
                    value: partnershipValue,
                    meta: partnershipMeta,
                  },
                ],
              },
            ],
          });
        } else {
          let existingType: NavType | undefined;
          for (let i = 0; i < existingApp.types.length; i++) {
            if (existingApp.types[i].typeName === partnershipType) {
              existingType = existingApp.types[i];
              break;
            }
          }
          if (!existingType) {
            existingApp.types.push({
              typeName: partnershipType,
              items: [
                {
                  label: partnershipLabel,
                  value: partnershipValue,
                  meta: partnershipMeta,
                },
              ],
            });
          } else {
            let found = false;
            for (let j = 0; j < existingType.items.length; j++) {
              if (existingType.items[j].value === partnershipValue) {
                found = true;
                break;
              }
            }
            if (!found) {
              existingType.items.push({
                label: partnershipLabel,
                value: partnershipValue,
                meta: partnershipMeta,
              });
            }
          }
        }

        // ...existing code...

        // fetch current user's groups and compute visibleNavData based on role
        try {
          const groups: any[] = await sp.web.currentUser.groups.get();
          const groupTitles = (groups || []).map((g) => (g.Title || "").toString());

          // If user is not in any group, show No Access and return
          if (!groupTitles || groupTitles.length === 0) {
            setVisibleNavData([]);
            setExpandedApps({});
            setSelectedTypeFilter(null);
            setNoAccess(true);
            setLoading(false);
            return;
          }

          // ...existing code...

          const has = (name: string) => groupTitles.some((t) => t === name);

          const partnershipAppName = "Partnership";
          const fundingAppName = "Funding";

          // ...existing code...

          const filtered: NavApp[] = [];
          const expandedInitial: Record<string, boolean> = {};
          let autoSelectedType: {
            application: string;
            typeName: string;
          } | null = null;

          // ...existing code...

          // If user is in partnership roles, include Partnership app accordingly
          if (has(partnershipSuperAdmin) || has(partnershipAdmin)) {
            let app: NavApp | undefined = undefined;
            for (let i = 0; i < navWithPartnership.length; i++) {
              const a = navWithPartnership[i];
              const appName = (a.application || "").toString();
              if (
                appName === partnershipAppName ||
                appName.toLowerCase().indexOf("partnership") !== -1
              ) {
                app = a;
                break;
              }
            }
            if (app) {
              expandedInitial[app.application] = true;
              if (has(partnershipSuperAdmin)) {
                filtered.push(app);
                if (!autoSelectedType) {
                  let defaultType = "List";
                  let found = false;
                  for (let ti = 0; ti < app.types.length; ti++) {
                    if (app.types[ti].typeName === defaultType) {
                      found = true;
                      break;
                    }
                  }
                  if (!found && app.types.length > 0)
                    defaultType = app.types[0].typeName;
                  autoSelectedType = {
                    application: app.application,
                    typeName: defaultType,
                  };
                }
              } else {
                const types: NavType[] = [];
                for (let ti = 0; ti < app.types.length; ti++) {
                  const tt = app.types[ti];
                  if (tt.typeName === "List") types.push(tt);
                }
                if (types.length > 0)
                  filtered.push({ application: app.application, types });
                if (!autoSelectedType && types.length > 0)
                  autoSelectedType = {
                    application: app.application,
                    typeName: types[0].typeName,
                  };
              }
            }
          }

          // ...existing code...

          // If user is in funding roles, include Funding app accordingly
          if (has(fundingSuperAdmin) || has(fundingAdmin)) {
            let app: NavApp | undefined = undefined;
            for (let i = 0; i < navWithPartnership.length; i++) {
              const a = navWithPartnership[i];
              const appName = (a.application || "").toString();
              if (
                appName === fundingAppName ||
                appName.toLowerCase().indexOf("funding") !== -1
              ) {
                app = a;
                break;
              }
            }
            if (app) {
              expandedInitial[app.application] = true;
              if (has(fundingSuperAdmin)) {
                filtered.push(app);
                if (!autoSelectedType) {
                  let defaultType = "List";
                  let found = false;
                  for (let ti = 0; ti < app.types.length; ti++) {
                    if (app.types[ti].typeName === defaultType) {
                      found = true;
                      break;
                    }
                  }
                  if (!found && app.types.length > 0)
                    defaultType = app.types[0].typeName;
                  autoSelectedType = {
                    application: app.application,
                    typeName: defaultType,
                  };
                }
              } else {
                const types: NavType[] = [];
                for (let ti = 0; ti < app.types.length; ti++) {
                  const tt = app.types[ti];
                  if (tt.typeName === "List") types.push(tt);
                }
                if (types.length > 0)
                  filtered.push({ application: app.application, types });
                if (!autoSelectedType && types.length > 0)
                  autoSelectedType = {
                    application: app.application,
                    typeName: types[0].typeName,
                  };
              }
            }
          }

          // ...existing code...

          // If no role-based filter matched, show everything
          if (filtered.length === 0) {
            setVisibleNavData(navWithPartnership);
            setExpandedApps({});
          } else {
            setVisibleNavData(filtered);
            setExpandedApps(expandedInitial);
            if (autoSelectedType) setSelectedTypeFilter(autoSelectedType);
          }
          setLoading(false);
        } catch (gErr) {
          console.warn("Could not fetch user groups, falling back to full nav", gErr);
          setVisibleNavData(navWithPartnership);
          setLoading(false);
        }

        // initialize expanded state (collapsed by default)
        const expanded: Record<string, boolean> = {};
        navWithPartnership.forEach((n) => (expanded[n.application] = false));
        setExpandedApps(expanded);
      } catch (error) {
        console.error("Error fetching master data", error);
        setLoading(false);
      }
    };

    getMasterdata(); // Fetch navigation data when component mounts
  }, []);

  const toggleApp = (name: string) => {
    setExpandedApps((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Always set the type filter and refresh grid when a Type is clicked
  const toggleType = (app: string, typeName: string) => {
    // const key = `${app}::${typeName}`;
    // setExpandedTypes((prev) => ({ ...prev, [key]: !prev[key] }));
    setSelectedTypeFilter({ application: app, typeName });
  };

  return (
    <div
      className="d-flex"
      style={{ minHeight: "80vh", fontFamily: "Segoe UI, Roboto, Arial" }}
    >
      {/* Sidebar (compact visual redesign only) */}
      <aside className="ap-sidebar">
        <div style={{ padding: "0 6px" }}>
          {/* Show currently selected list inside the navigation bar (moved from header) */}
          

          <div className="ap-section">
            <div
              className="ap-item"
              style={{ paddingTop: 6, paddingBottom: 6 }}
            >
              <span className="label">Dashboard</span>
              <span className="icon">🏠</span>
            </div>
          </div>

          <div className="ap-section">
            <div
              style={{ padding: "6px 10px", color: "#b8a7e6", fontSize: 12 }}
            >
              APPLICATIONS
            </div>
            {visibleNavData.length === 0 && (
              <div style={{ padding: "8px 12px", color: "#999" }}>
                Loading...
              </div>
            )}
            {visibleNavData.map((app) => (
              <div key={app.application}>
                <div
                  className="ap-item"
                  onClick={() => toggleApp(app.application)}
                  style={{ cursor: "pointer", borderRadius: 6 }}
                >
                  <span className="label" title={app.application}>
                    {app.application}
                  </span>
                  <span className="icon">
                    {expandedApps[app.application] ? "−" : "＋"}
                  </span>
                </div>

                {expandedApps[app.application] && (
                  <div className="ap-sublist">
                    {app.types.map((t) => {
                      const typeKey = `${app.application}::${t.typeName}`;
                      return (
                        <div key={t.typeName}>
                          <div
                            className="ap-typename"
                            onClick={() =>
                              toggleType(app.application, t.typeName)
                            }
                            style={{ cursor: "pointer" }}
                          >
                            <span
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                maxWidth: 86,
                              }}
                              onClick={(e) => {
                                console.log(
                                  "Clicked collapse type for",
                                  typeKey
                                );

                                e.preventDefault(); // prevents parent click (like toggling type)
                                setSelectedList(null); // clear selected list/grid
                              }}
                            >
                              {t.typeName}
                            </span>
                          </div>
                          {/* 
                          {expandedTypes[typeKey] && (
                            <div>
                               {t.items.map((it) => (
                                <a
                                  key={it.value}
                                  className="ap-link"
                                  href="#"
                                  title={it.label || it.value}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    // Pass full item (including meta) to selectedList
                                    setSelectedList(it);
                                  }}
                                >
                                  {it.label || it.value} {it.value ? `(${it.value})` : ''}
                                </a>
                              ))}
                            </div>
                          )} */}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-fill p-4">
        {/* Loader and access logic */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 100 }}>
            <div className="spinner-border text-primary" style={{ width: 70, height: 70, borderWidth: 8 }} role="status">
              <span className="sr-only">Loading...</span>
            </div>
            <div style={{ marginTop: 24, fontSize: 20, color: '#6b5aa6', fontWeight: 600 }}>Loading, please wait...</div>
          </div>
        ) : noAccess ? (
          <div style={{ color: 'red', fontWeight: 600, fontSize: 22, textAlign: 'center', marginTop: 80 }}>No Access</div>
        ) : selectedList ? (
          // If selectedList is a Group type, show GroupManager
          ((selectedList.meta && (selectedList.meta.Types === 'Group' || selectedList.meta.Type === 'Group')) ? (
            <GroupManager
              props={props}
              groupName={selectedList.value}
              onUserChanged={() => window.location.reload()}
            />
          ) : (
            <ListDataGrid
              props={props}
              listName={selectedList.value}
              listDetails={selectedList}
            />
          ))
        ) : (
          <>
            {/* Show a DataGrid of all lists (flattened navData) by default */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="m-0">Manage Lists</h3>
            </div>
            {visibleNavData && visibleNavData.length > 0 ? (
              (() => {
                const rows: any[] = [];
                visibleNavData.forEach((app) => {
                  app.types.forEach((t) => {
                    t.items.forEach((it) => {
                      // respect selectedTypeFilter if present
                      if (selectedTypeFilter) {
                        if (
                          selectedTypeFilter.application !== app.application ||
                          selectedTypeFilter.typeName !== t.typeName
                        )
                          return;
                      }
                      rows.push({
                        id: `${app.application}::${t.typeName}::${it.value}`,
                        application: app.application,
                        typeName: t.typeName,
                        label: it.label || it.value,
                        value: it.value,
                        meta: it.meta || it,
                      });
                    });
                  });
                });

                const listCols: GridColDef[] = [
                  {
                    field: "application",
                    headerName: "Application",
                    width: 160,
                  },
                  { field: "typeName", headerName: "Type", width: 120 },
                  { field: "label", headerName: "Name", width: 120 },
                  {
                    field: "description",
                    headerName: "Description",
                    width: 120,
                  },
                  {
                    field: "__actions",
                    headerName: "Actions",
                    width: 140,
                    sortable: false,
                    filterable: false,
                    renderCell: (params: any) => {
                      return (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              const row = params.row;
                              setSelectedList({
                                label: row.label,
                                value: row.value,
                                meta: row.meta,
                              });
                            }}
                            title="Edit"
                          >
                            ✏️ Edit
                          </button>
                        </div>
                      );
                    },
                  },
                ];

                return (
                  <div style={{ height: 620, width: "100%" }}>
                    <DataGrid rows={rows} columns={listCols} autoHeight />
                  </div>
                );
              })()
            ) : (
              <div>Loading lists...</div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default AdminPanel;
