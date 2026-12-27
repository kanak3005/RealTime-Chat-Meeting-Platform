//Purpose: Poori app ka route map, ek hi jagah. GuestRoute login/register ko logged-in users se bachata hai, ProtectedRoute dashboard aur room ko logged-out users se. Ye sab bina path wale layout routes hain, jo sirf <Outlet /> render karte hain. Landing, /system-check aur 404 sabke liye khule hain. /room/:code full-screen RoomLayout mein hai (sidebar nahi). /dashboard/join code se join karne ka page hai. lab/media, lab/loopback aur lab/room learning pages hain (Phase 4 aur 5.3).
import { Route, Routes } from "react-router-dom";
import AuthLayout from "../layouts/AuthLayout.jsx";
import DashboardLayout from "../layouts/DashboardLayout.jsx";
import PublicLayout from "../layouts/PublicLayout.jsx";
import RoomLayout from "../layouts/RoomLayout.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import JoinMeeting from "../pages/JoinMeeting.jsx";
import Landing from "../pages/Landing.jsx";
import LoopbackDemo from "../pages/lab/LoopbackDemo.jsx";
import MediaTest from "../pages/lab/MediaTest.jsx";
import RoomTest from "../pages/lab/RoomTest.jsx";
import MeetingRoom from "../pages/MeetingRoom.jsx";
import Login from "../pages/Login.jsx";
import Meetings from "../pages/Meetings.jsx";
import NotFound from "../pages/NotFound.jsx";
import Profile from "../pages/Profile.jsx";
import Register from "../pages/Register.jsx";
import SystemCheck from "../pages/SystemCheck.jsx";
import GuestRoute from "./GuestRoute.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
      </Route>
      <Route element={<GuestRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<RoomLayout />}>
          <Route path="/room/:code" element={<MeetingRoom />} />
        </Route>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="meetings" element={<Meetings />} />
          <Route path="join" element={<JoinMeeting />} />
          <Route path="profile" element={<Profile />} />
          <Route path="lab/media" element={<MediaTest />} />
          <Route path="lab/loopback" element={<LoopbackDemo />} />
          <Route path="lab/room" element={<RoomTest />} />
        </Route>
      </Route>
      <Route path="/system-check" element={<SystemCheck />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}