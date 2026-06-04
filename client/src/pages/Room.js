import { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";
import Editor from "@monaco-editor/react";
import Navbar from "../components/Navbar";

const SOCKET_URL = "http://localhost:5000";

function Room() {
  const { id } = useParams();
  const socketRef = useRef(null);

  const [code, setCode] = useState("");
  const [chat, setChat] = useState([]);
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState("python");
  const [output, setOutput] = useState("");
  const [users, setUsers] = useState([]);
  const [running, setRunning] = useState(false);
  const [saved, setSaved] = useState(true);
  const [input, setInput] = useState("");
  const [problem, setProblem] = useState(null);
const [tab, setTab] = useState("chat");

  /* =========================
     LOAD CODE
  ========================= */
  useEffect(() => {
    axios
      .get(`http://localhost:5000/api/rooms/${id}`)
      .then((res) => setCode(res.data.code || ""))
      .catch(() => setCode(""));
  }, [id]);

  /* =========================
     LOAD PROBLEM
  ========================= */
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/problems")
      .then((res) => {
        if (res.data.length > 0) {
          setProblem(res.data[0]);
        }
      })
      .catch(() => console.log("No problems"));
  }, []);

  /* =========================
     SOCKET
  ========================= */
  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.emit("join-room", id);

    socket.on("receive-code", setCode);
    socket.on("room-users", setUsers);

    socket.on("receive-message", (msg) => {
      setChat((prev) => [...prev, msg]);
    });

    return () => socket.disconnect();
  }, [id]);

  /* =========================
     AUTO SAVE
  ========================= */
  useEffect(() => {
    setSaved(false);

    const timer = setTimeout(() => {
      axios.post("http://localhost:5000/api/rooms/save", {
        roomId: id,
        code,
      });
      setSaved(true);
    }, 800);

    return () => clearTimeout(timer);
  }, [code, id]);

  /* =========================
     CODE CHANGE
  ========================= */
  const handleCodeChange = (value) => {
    setCode(value || "");

    socketRef.current.emit("code-change", {
      roomId: id,
      code: value,
    });
  };

  /* =========================
     RUN CODE
  ========================= */
  const runCode = async () => {
    setRunning(true);
    setOutput("Running...");

    try {
      const res = await axios.post(
        "http://localhost:5000/api/run",
        { code, language, input }
      );

      const run = res.data.run;

      if (!run) setOutput("No response");
      else if (run.stderr) setOutput(run.stderr);
      else if (run.output) setOutput(run.output);
      else setOutput("No Output");

    } catch {
      setOutput("Error running code");
    }

    setRunning(false);
  };

  /* =========================
     SUBMIT CODE  ✅ FIXED
  ========================= */
  const submitCode = async () => {
  if (!problem) return;

  setOutput("Checking...");

  try {
    const res = await axios.post(
      "http://localhost:5000/api/submit",
      {
        code,
        language,
        problemId: problem._id,
      }
    );

    const result = res.data.status;

    setOutput(result);

    await axios.post(
      "http://localhost:5000/api/session/save",
      {
        roomId: id,
        language,
        code,
        output: result
      }
    );

  } catch {
    setOutput("Submission Error");
  }
};
  /* =========================
     CHAT
  ========================= */
  const sendMessage = () => {
    if (!message.trim()) return;

    socketRef.current.emit("send-message", {
      roomId: id,
      message,
    });

    setChat((prev) => [...prev, `You: ${message}`]);
    setMessage("");
  };

  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col">

      <Navbar />

      <div className="flex-1 max-w-7xl mx-auto w-full px-4 py-3 grid grid-cols-12 gap-4">

        {/* LEFT */}
        <div className="col-span-12 lg:col-span-8 bg-slate-900 rounded-2xl border border-white/10 flex flex-col">

          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10">

            <div className="flex items-center gap-3">

              <h3 className="text-sm font-semibold">
                Room: <span className="text-blue-400">{id}</span>
              </h3>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-xs"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
                <option value="java">Java</option>
                <option value="cpp">C++</option>
              </select>

              <button
                onClick={runCode}
                className="bg-emerald-500 px-3 py-1 rounded text-sm"
              >
                ▶ Run
              </button>

              <button
                onClick={submitCode}
                className="bg-purple-500 px-3 py-1 rounded text-sm"
              >
                Submit
              </button>

            </div>

            <span className="text-xs text-green-400">
              ● {saved ? "Saved" : "Saving..."}
            </span>
          </div>

          {/* PROBLEM */}
          {problem && (
            <div className="mx-3 mt-3 bg-white/5 border border-white/10 p-3 rounded-lg">
              <h2 className="text-xl font-semibold text-white">{problem.title}</h2>
              <p className="text-sm text-gray-400">{problem.description}</p>

              <div className="text-xs text-blue-400 mt-2">
                Input: {problem.samples?.[0]?.input}
                <br />
                Output: {problem.samples?.[0]?.output}
              </div>
            </div>
          )}

          {/* EDITOR */}
          <div className="flex-1 p-2">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={handleCodeChange}
              theme="vs-dark"
            />
          </div>

          {/* INPUT + OUTPUT */}
          {/* INPUT + OUTPUT */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-3 border-t border-white/10 p-3">

  {/* INPUT */}
  <div className="flex flex-col">
    <p className="text-xs text-blue-400 mb-1">INPUT</p>

    <textarea
      value={input}
      onChange={(e) => setInput(e.target.value)}
      placeholder="Enter input..."
      className="w-full h-28 bg-slate-950 border border-slate-700 rounded-lg p-3 text-xs text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  {/* OUTPUT */}
  <div className="flex flex-col">
    <p className="text-xs text-green-400 mb-1">OUTPUT</p>

    <div className="h-28 bg-black border border-slate-700 rounded-lg p-3 text-xs text-green-400 overflow-auto">
      <pre className="whitespace-pre-wrap">{output}</pre>
    </div>
  </div>

</div>
        </div>

        {/* RIGHT */}
        {/* RIGHT */}
<div className="col-span-12 lg:col-span-4 bg-slate-900 rounded-2xl border border-white/10 flex flex-col relative overflow-hidden">

  {/* 🔥 TOP RIGHT (GREEN AREA) */}
  <div className="absolute top-3 right-3 flex items-center gap-1 z-5">

    
  </div>

  {/* TABS (RED AREA HEADER) */}
  <div className="flex border-b border-white/10 mt-2 text-sm">
    <button
      onClick={() => setTab("chat")}
      className={`flex-1 p-3 ${tab === "chat"
        ? "text-blue-400 border-b-2 border-blue-400"
        : "text-gray-500"
      }`}
    >
      Chat
    </button>

    <button
      onClick={() => setTab("users")}
      className={`flex-1 p-3 ${tab === "users"
        ? "text-blue-400 border-b-2 border-blue-400"
        : "text-gray-500"
      }`}
    >
      Users ({users.length})
    </button>
  </div>

  {/* BODY */}
  <div className="flex-1 overflow-y-auto p-3 text-xs">

    {/* CHAT */}
    {tab === "chat" && (
      chat.length === 0 ? (
        <div className="text-center text-gray-600 mt-20">
          // start a conversation with your team
        </div>
      ) : (
        <div className="space-y-2">
          {chat.map((msg, i) => (
            <div key={i} className="bg-slate-800 p-2 rounded">
              {msg}
            </div>
          ))}
        </div>
      )
    )}

    {/* USERS */}
    {tab === "users" && (
      <div className="space-y-2">
        {users.map((u, i) => (
          <div key={i} className="bg-slate-800 p-2 rounded">
            {u}
          </div>
        ))}
      </div>
    )}

  </div>

  {/* INPUT */}
  {tab === "chat" && (
    <div className="p-3 border-t border-white/10 flex gap-2">
      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="message the room..."
        className="flex-1 bg-slate-800 text-xs p-2 rounded"
      />
      <button
        onClick={sendMessage}
        className="bg-blue-500 px-3 rounded text-xs"
      >
        ➤
      </button>
    </div>
  )}

</div>
      </div>
    </div>
  );
}

export default Room;