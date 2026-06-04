import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";
import Logo from "../components/Logo";

function Dashboard() {
  const [roomId, setRoomId] = useState("");

  const [stats, setStats] = useState({
    rooms: 0,
    sessions: 0,
    lines: 0
  });

  const [history, setHistory] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const socket = io("http://localhost:5000");

    socket.on("stats", (data) => {
      setStats(data);
    });

    axios
      .get("http://localhost:5000/api/session/history")
      .then((res) => {
        setHistory(res.data);
      })
      .catch((err) => {
        console.log(err);
      });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinRoom = () => {
    if (!roomId) {
      alert("Enter Room ID");
      return;
    }

    navigate(`/room/${roomId}`);
  };

  const createRoom = () => {
    const id = Math.random().toString(36).substring(2, 8);
    navigate(`/room/${id}`);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="h-screen overflow-hidden text-white px-6 py-4 flex flex-col">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-4">

        <Logo />

        <div className="flex items-center gap-3">
          <span className="text-green-400 text-xs">
            ● connected
          </span>

          <div className="bg-blue-500 w-8 h-8 rounded-full flex items-center justify-center text-sm">
            HE
          </div>

          <button
            onClick={handleLogout}
            className="bg-red-500 hover:bg-red-600 px-2 py-1 text-xs rounded"
          >
            Logout
          </button>
        </div>
      </div>

      {/* TITLE */}
      <div className="mb-4">
        <p className="text-xs text-blue-400 tracking-widest">
          // DASHBOARD
        </p>

        <h2 className="text-3xl font-bold leading-tight">
          Where do you want to code today?
        </h2>

        <p className="text-gray-400 text-sm mt-1">
          ready to collaborate
        </p>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-3 gap-4 mb-4">

        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
          <h3 className="text-xl font-bold">
            {stats.rooms}
          </h3>

          <p className="text-gray-400 text-xs">
            ROOMS
          </p>
        </div>

        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
          <h3 className="text-xl font-bold">
            {stats.sessions}
          </h3>

          <p className="text-gray-400 text-xs">
            SESSIONS
          </p>
        </div>

        <div className="bg-white/5 p-4 rounded-lg border border-white/10">
          <h3 className="text-xl font-bold">
            {stats.lines}
          </h3>

          <p className="text-gray-400 text-xs">
            LINES
          </p>
        </div>

      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-2 gap-4 flex-1">

        {/* LEFT */}
        <div className="bg-white/5 p-5 rounded-xl border border-white/10 backdrop-blur-xl flex flex-col justify-center">

          <p className="text-blue-400 text-xs mb-1">
            // NEW SESSION
          </p>

          <h3 className="text-lg font-semibold mb-4">
            Join or create
          </h3>

          <input
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="room id"
            className="w-full p-2 mb-3 text-sm rounded bg-slate-800 border border-slate-700"
          />

          <button
            onClick={joinRoom}
            className="w-full bg-emerald-500 hover:bg-emerald-600 py-2 rounded text-sm mb-3"
          >
            Join Room
          </button>

          <button
            onClick={createRoom}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 py-2 rounded text-sm"
          >
            Create Room
          </button>

        </div>

        {/* RIGHT */}
        <div className="bg-white/5 p-5 rounded-xl border border-white/10 backdrop-blur-xl">

          <p className="text-blue-400 text-xs mb-1">
            // HISTORY
          </p>

          <h3 className="text-lg font-semibold mb-3">
            Recent Sessions
          </h3>

          <div className="space-y-2 text-sm">

            {history.length === 0 ? (
              <div className="text-gray-500">
                No sessions yet
              </div>
            ) : (
              history.map((item) => (
                <div
                  key={item._id}
                  className="flex justify-between bg-slate-800 p-2 rounded"
                >
                  <span className="font-medium">
                    {item.language.toUpperCase()}
                  </span>

                  <span className="text-blue-400 text-xs">
                    {item.roomId}
                  </span>
                </div>
              ))
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;