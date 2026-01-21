/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/no-floating-promises */
/*eslint-disable @typescript-eslint/explicit-function-return-type */
/*eslint-disable @typescript-eslint/no-explicit-any */
/*eslint-disable prefer-const */
import * as React from "react";
// import styles from './AdminPanel.module.scss';
import type { IAdminPanelProps } from "./IAdminPanelProps";
import { useState, useEffect } from "react";
import { sp } from "@pnp/sp";
import { ListDataGrid } from "./ListDataGrid";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { GroupManager } from "./GroupManager";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPenToSquare,
  faChevronUp,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";

export function AdminPanel(props: IAdminPanelProps): React.ReactElement {
  const [refreshFlag, setRefreshFlag] = useState<number>(0);
  const refreshPanel = () => setRefreshFlag((f) => f + 1);

  const findApp = function (apps: NavApp[], name: string): NavApp | undefined {
    for (let i = 0; i < apps.length; i++) {
      if (apps[i].application === name) return apps[i];
    }
    return undefined;
  };

  const filterTypes = function (types: NavType[], typeName: string): NavType[] {
    const result: NavType[] = [];
    for (let i = 0; i < types.length; i++) {
      if (types[i].typeName === typeName) result.push(types[i]);
    }
    return result;
  };

  const [selectedList, setSelectedList] = useState<any | null>(null);
  const masterList = "Master - Lists";
  const partnershipAdmin = "Jhpiego-Partnership-Admin";
  const partnershipSuperAdmin = "Jhpiego-Partnership-SuperAdmin";
  const fundingAdmin = "Jhpiego-Funding-Admin";
  const fundingSuperAdmin = "Jhpiego-Funding-SuperAdmin";
  const admin = "Admin";
  const superAdmin = "Super Admin";


  type NavItem = { label: string; value: string; meta?: any };
  type NavType = { typeName: string; items: NavItem[] };
  type NavApp = { application: string; types: NavType[] };

  const [visibleNavData, setVisibleNavData] = useState<NavApp[]>([]);
  const [expandedApps, setExpandedApps] = useState<Record<string, boolean>>({});
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<{
    application: string;
    typeName: string;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [noAccess, setNoAccess] = useState<boolean>(false);

  useEffect(() => {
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

    const styleId = "adminpanel-sidebar-css";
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

        /* Modern Sidebar Design */
        .ap-sidebar { 
          width: 280px; 
          min-width: 280px; 
          background: linear-gradient(180deg, #0A5691 0%, #065280 100%); 
          border-right: none;
          padding: 24px 16px;
          box-sizing: border-box;
          box-shadow: 4px 0 24px rgba(10, 86, 145, 0.15);
          border-radius: 0 30px;
        }

        .ap-sidebar .ap-item { 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          padding: 3px 16px; 
          color: #ffffff; 
          font-weight: 600; 
          font-size: 14px; 
          cursor: pointer; 
          border-radius: 12px; 
          transition: all 0.2s ease;
          margin-bottom: 6px;
          // background: rgba(255, 255, 255, 0.08);
        }
        
        .ap-sidebar .ap-item .label { 
          color: #ffffff; 
          font-size: 14px; 
          white-space: nowrap; 
          overflow: hidden; 
          text-overflow: ellipsis; 
          max-width: 160px;
          font-weight: 600;
        }

        .ap-sidebar .ap-item .icon { 
          color: #ffffff; 
          font-size: 18px; 
          // background: rgba(255, 255, 255, 0.15); 
          padding: 8px; 
          border-radius: 10px; 
          display: inline-flex; 
          align-items: center; 
          justify-content: center; 
          width: 38px; 
          height: 38px;
          font-weight: 700;
        }

        .ap-sidebar .ap-item:hover { 
          background: rgba(255, 255, 255, 0.18);
          transform: translateX(4px);
        }
        
        .ap-sidebar .ap-item.active { 
          background: rgba(101, 183, 233, 0.3);
          box-shadow: 0 4px 12px rgba(101, 183, 233, 0.2);
        }

        .ap-sidebar .ap-section { 
          margin-bottom: 20px; 
        }
        
        .ap-sidebar .ap-sublist { 
          background: transparent; 
          padding-left: 12px;
          margin-top: 8px;
        }

        .ap-sidebar .ap-typename { 
          font-size: 13px; 
          padding: 10px 14px; 
          color: #ffffff; 
          font-weight: 600; 
          display: flex; 
          justify-content: space-between; 
          align-items: center; 
          border-radius: 10px;
          // background: rgba(255, 255, 255, 0.06);
          margin-bottom: 4px;
          transition: all 0.2s ease;
        }

        .ap-sidebar .ap-typename.selected {
          background: rgba(101, 183, 233, 0.3);
          color: #fff;
          box-shadow: 0 2px 8px rgba(101, 183, 233, 0.15);
        }
        
        .ap-sidebar .ap-typename:hover { 
          background: rgba(255, 255, 255, 0.12);
          transform: translateX(2px);
        }

        .ap-sidebar a.ap-link { 
          display: block; 
          padding: 8px 14px; 
          color: rgba(255, 255, 255, 0.85); 
          text-decoration: none; 
          font-size: 13px; 
          border-radius: 8px; 
          margin: 3px 8px;
          transition: all 0.2s ease;
        }
        
        .ap-sidebar a.ap-link:hover { 
          background: rgba(255, 255, 255, 0.1); 
          color: #ffffff;
          transform: translateX(2px);
        }

        .ap-badge { 
          background: rgba(101, 183, 233, 0.3); 
          color: #ffffff; 
          padding: 6px 12px; 
          border-radius: 10px; 
          font-size: 12px;
          font-weight: 700;
        }

        .ap-sidebar .ap-header { 
          padding: 8px 16px; 
          color: rgba(255, 255, 255, 0.6); 
          font-size: 11px; 
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        /* Dashboard Section */
        .ap-dashboard-header {
          background: linear-gradient(135deg, #0A5691 0%, #65B7E9 100%);
          border-radius: 20px;
          padding: 12px;
          margin-bottom: 18px;
          box-shadow: 0 8px 32px rgba(10, 86, 145, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.2);
        }

        .ap-content-card {
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          padding: 8px;
          margin-bottom: 10px;
          border: 1px solid #f0f0f0;
          // height: 80vh;
        }

        /* DataGrid Enhancements */
        .MuiDataGrid-root {
          border: none !important;
          font-family: 'Segoe UI', Roboto, Arial, sans-serif !important;
        }

        .MuiDataGrid-root .MuiDataGrid-columnHeader {
          background: linear-gradient(180deg, #0A5691 0%, #065280 100%) !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          font-size: 14px !important;
          letter-spacing: 0.3px !important;
          border: none !important;
        }

        .MuiDataGrid-root .MuiDataGrid-columnSeparator {
          display: none !important;
        }

        .MuiDataGrid-root .MuiDataGrid-cell {
          border-bottom: 1px solid #f0f0f0 !important;
          padding: 16px !important;
        }

        .MuiDataGrid-root .MuiDataGrid-row {
          transition: all 0.2s ease !important;
        }

        .MuiDataGrid-root .MuiDataGrid-row:hover {
          background: rgba(101, 183, 233, 0.08) !important;
          transform: scale(1.01);
          box-shadow: 0 2px 12px rgba(10, 86, 145, 0.1);
        }

        /* Loading Spinner */
        .ap-loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 55vh;
        }

        .ap-spinner {
          width: 80px;
          height: 80px;
          border: 6px solid #f0f0f0;
          border-top: 6px solid #0A5691;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* Button Styles */
        .ap-btn-primary {
          background: linear-gradient(135deg, #0A5691 0%, #065280 100%);
          color: #ffffff;
          border: none;
          border-radius: 10px;
          padding: 10px 24px;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(10, 86, 145, 0.2);
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .ap-btn-primary:hover {
          background: linear-gradient(135deg, #65B7E9 0%, #0A5691 100%);
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(10, 86, 145, 0.3);
        }

        .ap-btn-primary:active {
          transform: translateY(0);
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  React.useEffect(() => {
    const load = async () => {
      setLoading(true);
      setNoAccess(false);

      let groupTitles: string[] | undefined = undefined;
      try {
        const groups: any[] = await sp.web.currentUser.groups.get();
        groupTitles = (groups || []).map((g) => (g.Title || "").toString());

        if (!groupTitles || groupTitles.length === 0) {
          setVisibleNavData([]);
          setExpandedApps({});
          setSelectedTypeFilter(null);
          setNoAccess(true);
          setLoading(false);
          return;
        }

        const has = (name: string) => groupTitles!.some((t) => t === name);
        const hasAnyRole =
          has(partnershipSuperAdmin) ||
          has(partnershipAdmin) ||
          has(fundingSuperAdmin) ||
          has(fundingAdmin) ||
          has(superAdmin) ||
          has(admin);

        if (!hasAnyRole) {
          setVisibleNavData([]);
          setExpandedApps({});
          setSelectedTypeFilter(null);
          setNoAccess(true);
          setLoading(false);
          return;
        }
      } catch (gErr) {
        console.warn(
          "Could not fetch user groups up-front, will fetch nav and fall back",
          gErr
        );
        groupTitles = undefined;
      }

      try {
        const masterData: any[] = await sp.web.lists
          .getByTitle(masterList)
          .items.select(
            "Title,Label,Description,Columns,EditableColumns,Application,Types"
          )
          .get();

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

        if (!groupTitles) {
          setVisibleNavData(navWithPartnership);
          setLoading(false);
        } else {
          const has = (name: string) => groupTitles!.some((t) => t === name);
          const filtered: NavApp[] = [];
          const expandedInitial: Record<string, boolean> = {};
          let autoSelectedType: {
            application: string;
            typeName: string;
          } | null = null;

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

          if (has(partnershipSuperAdmin)) {
            const app = findApp(navWithPartnership, "Partnership");
            if (app) {
              expandedInitial[app.application] = true;
              addUniqueApp(app);
              if (!autoSelectedType && app.types.length > 0) {
                autoSelectedType = {
                  application: app.application,
                  typeName: app.types[0].typeName,
                };
              }
            }
          }

          if (has(fundingSuperAdmin)) {
            const app = findApp(navWithPartnership, "Funding");
            if (app) {
              expandedInitial[app.application] = true;
              addUniqueApp(app);
              if (!autoSelectedType && app.types.length > 0) {
                autoSelectedType = {
                  application: app.application,
                  typeName: app.types[0].typeName,
                };
              }
            }
          }

          if (has(superAdmin)) {
            const app = findApp(navWithPartnership, "GSR Tracker");
            if (app) {
              expandedInitial[app.application] = true;
              addUniqueApp(app);
              if (!autoSelectedType && app.types.length > 0) {
                autoSelectedType = {
                  application: app.application,
                  typeName: app.types[0].typeName,
                };
              }
            }
          }

          if (has(partnershipAdmin) && !has(partnershipSuperAdmin)) {
            const app = findApp(navWithPartnership, "Partnership");
            if (app) {
              expandedInitial[app.application] = true;
              const types = filterTypes(app.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: app.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = {
                    application: app.application,
                    typeName: types[0].typeName,
                  };
                }
              }
            }
          }

          if (has(fundingAdmin) && !has(fundingSuperAdmin)) {
            const app = findApp(navWithPartnership, "Funding");
            if (app) {
              expandedInitial[app.application] = true;
              const types = filterTypes(app.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: app.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = {
                    application: app.application,
                    typeName: types[0].typeName,
                  };
                }
              }
            }
          }

          if (has(admin) && !has(superAdmin)) {
            const app = findApp(navWithPartnership, "GSR Tracker");
            if (app) {
              expandedInitial[app.application] = true;
              const types = filterTypes(app.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: app.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = {
                    application: app.application,
                    typeName: types[0].typeName,
                  };
                }
              }
            }
          }

          if (
            has(partnershipAdmin) &&
            has(fundingAdmin) &&
            !has(partnershipSuperAdmin) &&
            !has(fundingSuperAdmin)
          ) {
            const partnershipApp = findApp(navWithPartnership, "Partnership");
            const fundingApp = findApp(navWithPartnership, "Funding");
            if (partnershipApp) {
              expandedInitial[partnershipApp.application] = true;
              const types = filterTypes(partnershipApp.types, "List");
              if (types.length > 0) {
                addUniqueApp({
                  application: partnershipApp.application,
                  types,
                });
                if (!autoSelectedType) {
                  autoSelectedType = {
                    application: partnershipApp.application,
                    typeName: types[0].typeName,
                  };
                }
              }
            }
            if (fundingApp) {
              expandedInitial[fundingApp.application] = true;
              const types = filterTypes(fundingApp.types, "List");
              if (types.length > 0) {
                addUniqueApp({ application: fundingApp.application, types });
                if (!autoSelectedType) {
                  autoSelectedType = {
                    application: fundingApp.application,
                    typeName: types[0].typeName,
                  };
                }
              }
            }
          }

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

        // By default, all Application collapses are closed
        const expanded: Record<string, boolean> = {};
        navWithPartnership.forEach((n) => {
          expanded[n.application] = false;
        });
        setExpandedApps(expanded);
      } catch (error) {
        console.error("Error fetching master data", error);
        setLoading(false);
      }
    };

    load();
  }, [refreshFlag]);

  const toggleApp = (name: string) => {
    setExpandedApps((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const toggleType = (app: string, typeName: string) => {
    setSelectedTypeFilter({ application: app, typeName });
    setSelectedList(null); // Clear selectedList so ListDataGrid/GroupManager closes and new type is shown
  };

  if (!loading && noAccess) {
    return (
      <div className="ap-loading-container">
        <div
          style={{
            textAlign: "center",
            padding: "40px",
            background: "#fff",
            borderRadius: "16px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ fontSize: "64px", marginBottom: "20px" }}>🔒</div>
          <div
            style={{
              color: "#0A5691",
              fontWeight: 800,
              fontSize: 32,
              marginBottom: 12,
            }}
          >
            Access Denied
          </div>
          <div style={{ color: "#666", fontSize: 16 }}>
            You do not have permission to access this page.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="d-flex"
      style={{
        minHeight: "90vh",
        width: "100%",
        fontFamily: "Segoe UI, Roboto, Arial",
        background: "#f8f9fa",
        borderRadius: "15px",
        padding: "8px 0px",
      }}
    >
      <aside className="ap-sidebar">
        <div style={{ marginBottom: 10 }}>
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: "#ffffff",
              marginBottom: 4,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span style={{ fontSize: 28 }}>📊</span>
            Admin Panel
          </div>
          {/* <div style={{ fontSize: 12, color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>
            Manage your applications
          </div> */}
        </div>

        <div className="ap-section">
          <div className="ap-header">APPLICATIONS</div>
          {visibleNavData.length === 0 && (
            <div
              style={{
                padding: "12px 16px",
                color: "rgba(255,255,255,0.6)",
                fontSize: 13,
              }}
            >
              Loading applications...
            </div>
          )}
          {visibleNavData.map((app) => (
            <div key={app.application}>
              <div
                className="ap-item"
                onClick={() => toggleApp(app.application)}
                style={{ cursor: "pointer" }}
              >
                <span className="label" title={app.application}>
                  {app.application}
                </span>
                {/* <span className="icon">
                  {expandedApps[app.application] ? "−" : "＋"}
                </span> */}
                <span className="icon">
                  {expandedApps[app.application] ? (
                    <FontAwesomeIcon icon={faChevronUp} />
                  ) : (
                    <FontAwesomeIcon icon={faChevronDown} />
                  )}
                </span>
              </div>

              {expandedApps[app.application] && (
                <div className="ap-sublist">
                  {app.types.map((t) => (
                    <div key={t.typeName}>
                      <div
                        className={
                          "ap-typename" +
                          (selectedTypeFilter &&
                          selectedTypeFilter.application === app.application &&
                          selectedTypeFilter.typeName === t.typeName
                            ? " selected"
                            : "")
                        }
                        onClick={() => toggleType(app.application, t.typeName)}
                        style={{ cursor: "pointer" }}
                      >
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            flex: 1,
                          }}
                        >
                          {t.typeName}
                        </span>
                        <span
                          style={{ marginLeft: 8, fontSize: 11, opacity: 0.7 }}
                        >
                          {t.items.length}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>

      <main
        className="flex-fill"
        style={{ padding: "0px 15px", overflowY: "auto" }}
      >
        {loading ? (
          <div className="ap-loading-container">
            <div className="ap-spinner" />
            <div
              style={{
                marginTop: 24,
                fontSize: 18,
                color: "#0A5691",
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
          selectedList.meta &&
          (selectedList.meta.Types === "Group" ||
            selectedList.meta.Type === "Group") ? (
            <GroupManager
              props={props}
              groupName={selectedList.value}
              groupDetail={selectedList}
              onUserChanged={refreshPanel}
              onBack={() => setSelectedList(null)}
            />
          ) : (
            <ListDataGrid
              props={{...props, onBack: () => setSelectedList(null)}}
              listName={selectedList.value}
              listDetails={selectedList}
            />
          )
        ) : (
          <div>
            <div className="ap-dashboard-header">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  marginBottom: 6,
                }}
              >
                <span style={{ fontSize: 48 }}>📋</span>
                <div>
                  <h1
                    style={{
                      margin: 0,
                      color: "#ffffff",
                      fontWeight: 900,
                      fontSize: 36,
                      textShadow: "0 2px 8px rgba(0,0,0,0.1)",
                    }}
                  >
                    {selectedTypeFilter
                      ? selectedTypeFilter.typeName
                      : "Manage Lists"}
                  </h1>
                  {selectedTypeFilter && (
                    <div
                      style={{
                        color: "rgba(255,255,255,0.9)",
                        fontSize: 16,
                        marginTop: 8,
                        fontWeight: 500,
                      }}
                    >
                      {selectedTypeFilter.application} Application
                    </div>
                  )}
                </div>
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.95)",
                  fontSize: 15,
                  lineHeight: 1.6,
                }}
              >
                {selectedTypeFilter ? (
                  <>
                    Viewing all <strong>{selectedTypeFilter.typeName}</strong>{" "}
                    items. Click <strong>Edit</strong> to modify any list.
                  </>
                ) : (
                  <>
                    View and manage all available lists across your
                    applications. Click <strong>Edit</strong> to modify a list.
                  </>
                )}
              </div>
            </div>

            {visibleNavData && visibleNavData.length > 0 ? (
              (() => {
                const rows: any[] = [];
                visibleNavData.forEach((app) => {
                  app.types.forEach((t) => {
                    t.items.forEach((it) => {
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
                        description: it.meta?.Description || "",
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
                    field: "label",
                    headerName: "Name",
                    flex: 1,
                    minWidth: 180,
                    renderCell: (params: any) => (
                      <div style={{ color: "#666", fontSize: 14 }}>
                        {params.value}
                      </div>
                    ),
                  },
                  {
                    field: "description",
                    headerName: "Description",
                    flex: 2,
                    minWidth: 260,
                    renderCell: (params: any) => (
                      <div style={{ color: "#888", fontSize: 13 }}>
                        {params.value || (
                          <span style={{ color: "#bbb" }}>No description</span>
                        )}
                      </div>
                    ),
                  },
                  {
                    field: "__actions",
                    headerName: "Actions",
                    width: 130,
                    sortable: false,
                    filterable: false,
                    renderCell: (params: any) => (
                      <button
                        className="ap-btn-primary"
                        onClick={(e) => {
                          e.stopPropagation();
                          const row = params.row;
                          setSelectedList({
                            label: row.label,
                            value: row.value,
                            meta: row.meta,
                          });
                        }}
                        title="Edit this list"
                      >
                        <FontAwesomeIcon icon={faPenToSquare} />
                        Edit
                      </button>
                    ),
                  },
                ];

                return (
                  <div className="ap-content-card">
                    <DataGrid
                      rows={rows}
                      columns={listCols}
                      autoHeight
                      // disableColumnMenu
                      disableColumnMenu={false}
                      disableRowSelectionOnClick
                      pageSizeOptions={[5, 10, 25, 50, 100]}
                      initialState={{
                        pagination: {
                          paginationModel: { pageSize: 5 },
                        },
                      }}
                      sx={{
                        "& .MuiDataGrid-virtualScroller": {
                          minHeight: "250px",
                        },
                        "& .MuiDataGrid-footerContainer": {
                          borderTop: "2px solid #f0f0f0",
                          background: "#fafafa",
                        },
                      }}
                    />
                  </div>
                );
              })()
            ) : (
              <div
                className="ap-content-card"
                style={{ textAlign: "center", padding: 60 }}
              >
                <div style={{ fontSize: 48, marginBottom: 20 }}>📦</div>
                <div
                  style={{
                    color: "#0A5691",
                    fontWeight: 700,
                    fontSize: 20,
                    marginBottom: 12,
                  }}
                >
                  No Lists Available
                </div>
                <div style={{ color: "#666", fontSize: 15 }}>
                  There are no lists to display at the moment.
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
export default AdminPanel;
