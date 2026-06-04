import { useState, useEffect } from "react";

function Navbar({ users = [] }) {

  const userName = "HE"; // later connect auth

  return (
    <div className="w-full bg-slate-950 border-b border-white/10 px-6 py-3 flex items-center justify-between">

      {/* LEFT → LOGO */}
      <h1 className="text-2xl font-bold text-white">
        Code<span className="text-blue-400">Sync</span>
      </h1>

      {/* RIGHT → (YOUR GREEN AREA 🔥) */}
      <div className="flex items-center gap-4">

        {/* ONLINE */}
        <div className="text-green-400 text-xs bg-green-500/10 px-3 py-1 rounded-full flex items-center gap-1">
          <span className="w-2 h-2 bg-green-400 rounded-full"></span>
          {users.length} online
        </div>

        {/* AVATAR */}
        <div className="w-9 h-9 bg-blue-500 rounded-full flex items-center justify-center text-sm font-bold">
          {userName}
        </div>

        {/* LEAVE */}
        <button
          onClick={() => window.location.href = "/dashboard"}
          className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-1 rounded-lg text-sm hover:bg-red-500/30 transition"
        >
          Leave
        </button>

      </div>
    </div>
  );
}

export default Navbar;