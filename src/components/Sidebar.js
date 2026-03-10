function Sidebar() {
  return (
    <div className="w-64 h-screen bg-gray-900 text-white flex flex-col p-5">

      <h1 className="text-2xl font-bold mb-8">
        FinanceAI
      </h1>

      <nav className="flex flex-col gap-4">

        <a href="/dashboard" className="hover:text-gray-300">
          Dashboard
        </a>

        <a href="/chat" className="hover:text-gray-300">
          AI Assistant
        </a>

        <a href="/simulation" className="hover:text-gray-300">
          Simulation
        </a>

        <a href="/" className="hover:text-gray-300 mt-auto">
          Logout
        </a>

      </nav>

    </div>
  );
}

export default Sidebar;