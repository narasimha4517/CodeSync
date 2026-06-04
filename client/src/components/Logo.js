function Logo({ size = "text-3xl" }) {
  return (
    <div className="flex items-center gap-3 select-none">
      
      {/* ICON */}
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg animate-pulse">
        <span className="text-white text-lg font-bold">⚡</span>
      </div>

      {/* TEXT */}
      <h1
        className={`${size} font-bold tracking-wide text-white relative`}
        style={{
          textShadow: "0 0 10px rgba(59,130,246,0.7)"
        }}
      >
        Code<span className="text-blue-400">Sync</span>
      </h1>
    </div>
  );
}

export default Logo;