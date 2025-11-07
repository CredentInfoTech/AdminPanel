/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/explicit-function-return-type */
/*eslint-disable @typescript-eslint/no-explicit-any */
/*eslint-disable prefer-const */
import * as React from "react";
import styles from './AdminPanel.module.scss';
import type { IAdminPanelProps } from "./IAdminPanelProps";
import { useState, useEffect } from "react";
import { sp } from "@pnp/sp";
import { ListDataGrid } from "./ListDataGrid";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { GroupManager } from "./GroupManager";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/free-solid-svg-icons';

export function AdminPanel(props: IAdminPanelProps): React.ReactElement {
  // Expose a refresh function to reload navigation data
  const [refreshFlag, setRefreshFlag] = useState<number>(0);
  const refreshPanel = () => setRefreshFlag(f => f + 1);
  // Helper function to find app by name
  const findApp = function(apps: NavApp[], name: string): NavApp | undefined {
    for (let i = 0; i < apps.length; i++) {
      if (apps[i].application === name) return apps[i];
    }
    return undefined;
  };
  // Helper function to filter types by name
  const filterTypes = function(types: NavType[], typeName: string): NavType[] {
    const result: NavType[] = [];
    for (let i = 0; i < types.length; i++) {
      if (types[i].typeName === typeName) result.push(types[i]);
    }
    return result;
  };
  // console.log("AdminPanel props:", props);
  // sample user/demo state removed; this panel focuses on lists
  const [selectedList, setSelectedList] = useState<any | null>(null);
  const masterList = "Master - Lists";
  const partnershipAdmin = "Jhpiego-Partnership-Admin";
  const partnershipSuperAdmin = "Jhpiego-Partnership-SuperAdmin";
  const fundingAdmin = "Jhpiego-Funding-Admin";
  const fundingSuperAdmin = "Jhpiego-Funding-SuperAdmin";
  type NavItem = { label: string; value: string; meta?: any };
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
    // Fetch the current user's groups first so we can show No Access immediately
    const load = async () => {
      setLoading(true);
      setNoAccess(false);

      let groupTitles: string[] | undefined = undefined;
      try {
        const groups: any[] = await sp.web.currentUser.groups.get();
        groupTitles = (groups || []).map((g) => (g.Title || "").toString());
        // If user is not in any group, show No Access immediately
        if (!groupTitles || groupTitles.length === 0) {
          setVisibleNavData([]);
          setExpandedApps({});
          setSelectedTypeFilter(null);
          setNoAccess(true);
          setLoading(false);
          return;
        }
        // Quick role check: if user is not in any of the admin groups, show No Access
        const has = (name: string) => groupTitles!.some((t) => t === name);
        const hasAnyRole =
          has(partnershipSuperAdmin) ||
          has(partnershipAdmin) ||
          has(fundingSuperAdmin) ||
          has(fundingAdmin);
        if (!hasAnyRole) {
          setVisibleNavData([]);
          setExpandedApps({});
          setSelectedTypeFilter(null);
          setNoAccess(true);
          setLoading(false);
          return;
        }
      } catch (gErr) {
        // If group fetch fails, continue and fall back to showing nav if possible
        console.warn("Could not fetch user groups up-front, will fetch nav and fall back", gErr);
        groupTitles = undefined;
      }

      // At this point user appears to have access (or we couldn't fetch groups). Fetch master list data.
      try {
        const masterData: any[] = await sp.web.lists
          .getByTitle(masterList)
          .items.select(
            "Title,Label,Description,Columns,EditableColumns,Application,Types"
          )
          .get();

        // Group by Application -> Types -> items (capture item meta)
        const appMap: Record<string, Record<string, NavItem[]>> = {};
        masterData.forEach((item: any) => {
          const app = (item.Application || "Other").toString();
          const type = (item.Types || item.Type || "General").toString();
          const label = (item.Label || item.Title || "").toString();
          const value = (item.Title || item.Label || label).toString();
          const meta = {
            Columns: item.Columns,
            EditableColumns: item.EditableColumns,
            Description: item.Description,
            Label: item.Label,
            Title: item.Title,
            Application: item.Application,
            Types: item.Types,
            raw: item,
          };

          if (!appMap[app]) appMap[app] = {};
          if (!appMap[app][type]) appMap[app][type] = [];

          // keep unique by value
          if (!appMap[app][type].some((i) => i.value === value)) {
            appMap[app][type].push({ label: label || value, value, meta });
          }
        });

        let nav: NavApp[] = Object.keys(appMap).map((appName) => ({
          application: appName,
          types: Object.keys(appMap[appName]).map((typeName) => ({
            typeName,
            items: appMap[appName][typeName],
          })),
        }));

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

        // If we couldn't retrieve groups earlier, just show the full nav
        if (!groupTitles) {
          setVisibleNavData(navWithPartnership);
          setLoading(false);
        } else {

          // Helper to check group membership
          const has = (name: string) => groupTitles!.some((t) => t === name);
          const filtered: NavApp[] = [];
          const expandedInitial: Record<string, boolean> = {};
          let autoSelectedType: { application: string; typeName: string } | null = null;




          // Helper to add unique applications and types
          const addUniqueApp = (appObj: NavApp) => {
            let exists = false;
            let existingApp: NavApp | undefined = undefined;
            for (let i = 0; i < filtered.length; i++) {
              if (filtered[i].application === appObj.application) {
                exists = true;
                existingApp = filtered[i];
                break;
              }
            }
            if (!exists) {
              filtered.push(appObj);
            } else if (existingApp) {
              for (let j = 0; j < appObj.types.length; j++) {
                const typeObj = appObj.types[j];
                let typeExists = false;
                for (let k = 0; k < existingApp.types.length; k++) {
                  if (existingApp.types[k].typeName === typeObj.typeName) {
                    typeExists = true;
                    break;
                  }
                }
                if (!typeExists) {
                  existingApp.types.push(typeObj);
                }
              }
            }
          };

          // Partnership SuperAdmin: show all Partnership types/details
          if (has(partnershipSuperAdmin)) {
            const app = findApp(navWithPartnership, "Partnership");
            if (app) {
              expandedInitial[app.application] = true;
              addUniqueApp(app);
              if (!autoSelectedType && app.types.length > 0) {
                autoSelectedType = { application: app.application, typeName: app.types[0].typeName };
              }
            }
          }

          // Funding SuperAdmin: show all Funding types/details
          if (has(fundingSuperAdmin)) {
            const app = findApp(navWithPartnership, "Funding");
            if (app) {
              expandedInitial[app.application] = true;
              addUniqueApp(app);
              if (!autoSelectedType && app.types.length > 0) {
                autoSelectedType = { application: app.application, typeName: app.types[0].typeName };
              }
            }
          }

          // Partnership Admin: show only Partnership types list
          if (has(partnershipAdmin) && !has(partnershipSuperAdmin)) {
            const app = findApp(navWithPartnership, "Partnership");
            if (app) {
              expandedInitial[app.application] = true;
              const types = filterTypes(app.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: app.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = { application: app.application, typeName: types[0].typeName };
                }
              }
            }
          }

          // Funding Admin: show only Funding types list
          if (has(fundingAdmin) && !has(fundingSuperAdmin)) {
            const app = findApp(navWithPartnership, "Funding");
            if (app) {
              expandedInitial[app.application] = true;
              const types = filterTypes(app.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: app.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = { application: app.application, typeName: types[0].typeName };
                }
              }
            }
          }

          // If user is in both Partnership and Funding SuperAdmin, show all for both
          // Already handled above by pushing both apps if both roles exist

          // If user is in both Partnership and Funding Admin, show both lists
          if (has(partnershipAdmin) && has(fundingAdmin) && !has(partnershipSuperAdmin) && !has(fundingSuperAdmin)) {
            const partnershipApp = findApp(navWithPartnership, "Partnership");
            const fundingApp = findApp(navWithPartnership, "Funding");
            if (partnershipApp) {
              expandedInitial[partnershipApp.application] = true;
              const types = filterTypes(partnershipApp.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: partnershipApp.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = { application: partnershipApp.application, typeName: types[0].typeName };
                }
              }
            }
            if (fundingApp) {
              expandedInitial[fundingApp.application] = true;
              const types = filterTypes(fundingApp.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: fundingApp.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = { application: fundingApp.application, typeName: types[0].typeName };
                }
              }
            }
          }

          // Add fallback: if user is not in any relevant group, show nothing
          if (filtered.length === 0) {
            setVisibleNavData([]);
            setExpandedApps({});
            setSelectedTypeFilter(null);
          } else {
            setVisibleNavData(filtered);
            setExpandedApps(expandedInitial);
            if (autoSelectedType) setSelectedTypeFilter(autoSelectedType);
          }
          setLoading(false);
        }

        // initialize expanded state (collapsed by default)
        const expanded: Record<string, boolean> = {};
        navWithPartnership.forEach((n) => (expanded[n.application] = false));
        setExpandedApps((prev) => ({ ...expanded, ...prev }));
      } catch (error) {
        console.error("Error fetching master data", error);
        setLoading(false);
      }
    };

    load(); // Fetch navigation data when component mounts or refreshFlag changes
  }, [refreshFlag]);

  const toggleApp = (name: string) => {
    setExpandedApps((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  // Always set the type filter and refresh grid when a Type is clicked
  const toggleType = (app: string, typeName: string) => {
    // const key = `${app}::${typeName}`;
    // setExpandedTypes((prev) => ({ ...prev, [key]: !prev[key] }));
    setSelectedTypeFilter({ application: app, typeName });
  };

  // If user has no required admin role, show only a No Access page and render nothing else
  if (!loading && noAccess) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "80vh",
          fontFamily: "Segoe UI, Roboto, Arial",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ color: "red", fontWeight: 800, fontSize: 28 }}>
            No Access
          </div>
          <div style={{ marginTop: 12, color: "#666" }}>
            You do not have permission to access this page.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="d-flex"
      style={{ minHeight: "80vh", width:"95vw", fontFamily: "Segoe UI, Roboto, Arial" }}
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
        {/* Loader and access logic */}
        {loading ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 100,
            }}
          >
            <div
              className="spinner-border text-primary"
              style={{ width: 70, height: 70, borderWidth: 8 }}
              role="status"
            >
              <span className="sr-only">Loading...</span>
            </div>
            <div
              style={{
                marginTop: 24,
                fontSize: 20,
                color: "#6b5aa6",
                fontWeight: 600,
              }}
            >
              Loading, please wait...
            </div>
          </div>
        ) : noAccess ? (
          <div
            style={{
              color: "red",
              fontWeight: 600,
              fontSize: 22,
              textAlign: "center",
              marginTop: 80,
            }}
          >
            No Access
          </div>
        ) : selectedList ? (
          // If selectedList is a Group type, show GroupManager
          selectedList.meta &&
          (selectedList.meta.Types === "Group" ||
            selectedList.meta.Type === "Group") ? (
            <GroupManager
              props={props}
              groupName={selectedList.value}
              groupDetail={selectedList}
              onUserChanged={refreshPanel}
            />
          ) : (
            <ListDataGrid
              props={props}
              listName={selectedList.value}
              listDetails={selectedList}
            />
          )
        ) : (
          // Remove fragment, just return the redesigned section directly
          // This fixes the JSX fragment/closing tag errors
          <div
            style={{
              background: "linear-gradient(135deg, #fff 0%, #65B7E9 100%)",
              borderRadius: 20,
              boxShadow: "0 6px 32px 0 rgba(10,86,145,0.10)",
              padding: "2vw 2vw 1.5vw 2vw",
              marginBottom: '3vw',
              border: "1.5px solid #0A5691",
              maxWidth: '96vw',
              minWidth: 320,
              width: '100%',
              marginLeft: "auto",
              marginRight: "auto",
              minHeight: '40vh',
              height: 'auto',
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div className="d-flex align-items-center mb-4" style={{ width: '100%', maxWidth: 1100, margin: '0 auto', paddingRight: 0 }}>
                  <span style={{
                    background: "#0A5691",
                    color: "#fff",
                    borderRadius: 12,
                    padding: "12px 18px",
                    fontWeight: 700,
                    fontSize: 26,
                    letterSpacing: 0.5,
                    boxShadow: "0 2px 12px 0 rgba(10,86,145,0.10)"
                  }}>📋</span>
                  <h2 style={{ margin: 0, color: "#0A5691", fontWeight: 900, fontSize: '2.2vw', letterSpacing: 0.2, textShadow: "0 2px 8px #65B7E930", wordBreak: 'break-word', flex: 1, paddingLeft: 16 }}>
                    {selectedTypeFilter ? (
                      <>
                        {selectedTypeFilter.typeName} 
                        <span style={{ fontWeight: 400, fontSize: '1.1vw', marginLeft: 12, color: '#65B7E9' }}>
                          {/* ({selectedTypeFilter.application}) */}
                        </span>
                      </>
                    ) : (
                      'Manage Lists'
                    )}
                  </h2>
                </div>
              </div>
            </div>
            <div style={{ marginBottom: '1.2vw', color: "#7b7b7b", fontSize: '1vw', fontWeight: 500 }}>
              {selectedTypeFilter ? (
                <>
                  <span style={{ color: '#0A5691', fontWeight: 700, fontSize: '1.1vw' }}>
                    Showing all <b>{selectedTypeFilter.typeName}</b>.
                  </span>
                  <span style={{ color: '#000', fontWeight: 400, fontSize: '1vw', marginLeft: 8 }}>
                    Click <b>Edit</b> to modify a list.
                  </span>
                </>
              ) : (
                <>
                  <span style={{ color: '#0A5691', fontWeight: 700, fontSize: '1.1vw' }}>View and manage all available lists.</span>
                  <span style={{ color: '#000', fontWeight: 400, fontSize: '1vw', marginLeft: 8 }}>Click <b>Edit</b> to modify a list.</span>
                </>
              )}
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
                  // use minWidth and maxWidth to prevent uncontrolled expansion
                  { field: "label", headerName: "Name", minWidth: 220, maxWidth: 420, headerClassName: styles.apListHeader, cellClassName: styles.apListCellLabel },
                  {
                    field: "description",
                    headerName: "Description",
                    minWidth: 280,
                    maxWidth: 720,
                    headerClassName: styles.apListHeader,
                    cellClassName: styles.apListCellDesc,
                    valueGetter: (params: any) => params.row.meta?.Description || "",
                  },
                  {
                    field: "__actions",
                    headerName: "Actions",
                    width: 130,
                    minWidth: 120,
                    sortable: false,
                    filterable: false,
                    headerClassName: styles.apListHeader,
                    cellClassName: styles.apListCellAction,
                    renderCell: (params: any) => {
                       return (
                         <div style={{ display: "flex", gap: 8 }}>
                           <button
                             className="btn btn-sm"
                             style={{
                               fontWeight: 700,
                               borderRadius: 7,
                               fontSize: 16,
                               background: '#0A5691',
                               color: '#fff',
                               border: 'none',
                               boxShadow: '0 1px 4px #0A569120',
                               padding: '6px 18px',
                               transition: 'background 0.2s',
                               display: 'inline-flex',
                               alignItems: 'center',
                             }}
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
                             onMouseOver={e => (e.currentTarget.style.background = '#65B7E9')}
                             onMouseOut={e => (e.currentTarget.style.background = '#0A5691')}
                           >
                             <FontAwesomeIcon icon={faPenToSquare} style={{color: 'inherit' }} />
                           </button>
                         </div>
                       );
                     },
                  },
                ];

                return (
                  <div style={{ height: 540, width: "100%", maxWidth: 1100, minWidth: 320, margin: '0 auto', background: "#fff", borderRadius: 14, boxShadow: "0 2px 16px 0 #0A569120", padding: 22, paddingRight: 22, boxSizing: 'border-box' }}>
                    <style>{`
                      .ap-list-header {
                        background: #0A5691 !important;
                        color: #fff !important;
                        font-weight: 800;
                        font-size: 16px;
                        letter-spacing: 0.5px;
                        border-bottom: 2px solid #65B7E9;
                      }
                      .ap-list-cell-app {
                        color: #0A5691 !important;
                        font-weight: 700;
                        font-size: 15px;
                      }
                      .ap-list-cell-type {
                        color: #65B7E9 !important;
                        font-weight: 700;
                        font-size: 15px;
                      }
                      .ap-list-cell-label {
                        color: #000 !important;
                        font-weight: 700;
                        font-size: 15px;
                      }
                      .ap-list-cell-desc {
                        color: #0A5691 !important;
                        font-size: 14px;
                        font-weight: 400;
                      }
                      .ap-list-cell-action {
                        text-align: center;
                      }
                      .MuiDataGrid-root .MuiDataGrid-cell {
                        font-size: 15px;
                        padding-top: 12px;
                        padding-bottom: 12px;
                        border-bottom: 1px solid #65B7E930;
                      }
                      .MuiDataGrid-root .MuiDataGrid-row {
                        border-radius: 10px;
                        transition: background 0.2s;
                      }
                      .MuiDataGrid-root .MuiDataGrid-row:hover {
                        background: #65B7E920;
                      }
                    `}</style>
                    <DataGrid
                      rows={rows}
                      columns={listCols}
                      // fill the fixed container height (container is 540px tall)
                      style={{ height: '100%' }}
                      disableColumnMenu
                      density="standard"
                      sx={{
                        // ensure some right spacing in the virtual scroller on large screens
                        '& .MuiDataGrid-virtualScroller': {
                          pr: '2.5rem',
                        },
                      }}
                    />
                  </div>
                );
              })()
            ) : (
              <div style={{ color: "#b89be6", fontWeight: 600, fontSize: 20, textAlign: "center", padding: 40 }}>Loading lists...</div>
            )}
          </div>
        )}

        
      </main>
    </div>
  );
}

export default AdminPanel;
