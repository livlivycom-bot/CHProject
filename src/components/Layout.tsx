import { Outlet, useLocation } from "react-router";
import Sidebar from "./Sidebar";
import PlayerBar from "./PlayerBar";

export default function Layout() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/register";

  if (isAuthPage) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-[#121212]">
      <Sidebar />
      <div className="ml-[200px] min-h-screen pb-[80px]">
        <Outlet />
      </div>
      <PlayerBar />
    </div>
  );
}
