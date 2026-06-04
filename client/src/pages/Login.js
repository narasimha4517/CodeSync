import CodeAnimation from "../components/CodeAnimation";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";



function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate(); // ✅ add navigation

  const handleLogin = () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    console.log("Login Data:", email, password);

    // ✅ STORE USER (important for ProtectedRoute)
    localStorage.setItem("user", JSON.stringify({ email }));

    alert("Login Successful 🚀");

    // ✅ REDIRECT
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6">

      {/* APP TITLE */}
      

<Logo />
      {/* MAIN CARD */}
      <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl flex overflow-hidden w-[900px] border border-white/20 login-card hover:scale-[1.01] transition duration-300">

        {/* LEFT SIDE */}
        <div className="w-1/2 p-10 bg-gradient-to-br from-white/15 to-white/5 backdrop-blur-lg border-r border-white/20">

          <h2 className="text-3xl font-bold text-white mb-2">Login</h2>
          <p className="text-gray-300 mb-6">
            If you have an account, please login
          </p>

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full mb-4 px-4 py-3 bg-white/20 hover:bg-white/25 transition border border-white/30 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full mb-2 px-4 py-3 bg-white/20 hover:bg-white/25 transition border border-white/30 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          <div className="text-right text-sm text-blue-300 mb-4 cursor-pointer hover:underline">
            Forgot Password?
          </div>

          <button
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 transition text-white py-3 rounded-lg font-semibold shadow-lg"
          >
            Log In
          </button>

          <div className="flex items-center my-6">
            <div className="flex-1 h-[1px] bg-white/20"></div>
            <span className="mx-3 text-gray-400 text-sm">OR</span>
            <div className="flex-1 h-[1px] bg-white/20"></div>
          </div>

          <button className="w-full border border-white/30 text-white py-3 rounded-lg hover:bg-white/10 transition">
            Login with Google
          </button>

        </div>

        {/* RIGHT SIDE */}
        <div className="w-1/2 bg-slate-900 flex items-center justify-center p-6 relative">

          <div className="absolute inset-0 shadow-[0_0_120px_rgba(59,130,246,0.35)] rounded-r-2xl"></div>

          <div className="w-[380px] h-[580px] relative z-10">
            <CodeAnimation />
          </div>

        </div>

      </div>

    </div>
  );
}

export default Login;