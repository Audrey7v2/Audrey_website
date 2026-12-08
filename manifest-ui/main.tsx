import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Alert, ConfigProvider, Segmented } from "antd";
import zhCN from "antd/locale/zh_CN";
import { client, type Schema } from "../api/client";
import { Quality, ArchiveLedger, DemoQuality } from "../pages/Quality";
import { Settings } from "../pages/Settings";
import { Workbench } from "../pages/Workbench";
import "./style.css";
import { AppShell, pages, type Page } from "./AppShell";
function current(): Page {
  const key = location.hash.slice(1).split("?")[0];
  return key in pages ? (key as Page) : "workbench";
}
function App() {
  const [batch,setBatch]=useState(()=>sessionStorage.getItem("manifest-portfolio-batch")||"demo");
  const [page, setPage] = useState<Page>(current),
    [system, setSystem] = useState<Schema<"SystemStatus">>(),
    [error, setError] = useState(false);
  useEffect(() => {
    const change = () => setPage(current());
    window.addEventListener("hashchange", change);
    const refreshSystem = () => {
      if (document.visibilityState === "hidden") return;
      client
        .GET("/api/v1/system")
        .then((r) => {
          setSystem(r.data);
          setError(!r.data);
        })
        .catch(() => setError(true));
    };
    refreshSystem();
    window.addEventListener("focus", refreshSystem);
    const timer = window.setInterval(refreshSystem, 15000);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("focus", refreshSystem);
      window.clearInterval(timer);
    };
  }, []);
  return (
    <ConfigProvider
      locale={zhCN}
      button={{ autoInsertSpace: false }}
      theme={{
        token: {
          colorPrimary: "#12695f",
          borderRadius: 7,
          fontFamily:
            '-apple-system,BlinkMacSystemFont,"PingFang SC","Segoe UI",sans-serif',
          fontSize: 13,
        },
      }}
    >
      <AppShell page={page} system={system}>
        {page!=="settings" && <Segmented aria-label="订单批次" style={{marginBottom:16}} value={batch} options={[{label:"运行演示",value:"demo"},{label:"上海 11 月历史核查",value:"archive"}]} onChange={value=>{setBatch(String(value));sessionStorage.setItem("manifest-portfolio-batch",String(value));}}/>}
        {error ? (
          <Alert
            type="error"
            title="后端连接失败，环境状态无法确认"
            description="未读取或执行任何订单；恢复连接后刷新页面。"
          />
        ) : system ? (
          page === "workbench" && batch==="archive" ? <ArchiveLedger/> : page === "workbench" ? (
            <Workbench
              key={system.environment}
              environment={system.environment}
            />
          ) : page === "quality" ? (
            batch==="archive"?<Quality/>:<DemoQuality/>
          ) : (
            <Settings environment={system.environment} />
          )
        ) : (
          <p>正在读取后端环境…</p>
        )}
      </AppShell>
    </ConfigProvider>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
