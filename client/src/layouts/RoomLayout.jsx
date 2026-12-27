//Purpose: Meeting room ka full-screen frame: sidebar nahi, poori screen ki height. Andar ka content Outlet se aata hai aur zarurat par scroll hota hai.
import { Outlet } from "react-router-dom";

export default function RoomLayout() {
  return (
    <div className="flex h-dvh flex-col bg-ivory text-charcoal">
      <main className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col overflow-y-auto p-3 sm:p-4">
        <Outlet />
      </main>
    </div>
  );
}