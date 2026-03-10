import Sidebar from "../components/Sidebar";

function Dashboard() {
  return (
    <div className="flex">

      <Sidebar />

      <div className="flex-1 bg-gray-100 min-h-screen p-10">

        <h1 className="text-3xl font-bold mb-6">
          Financial AI Dashboard
        </h1>

        <div className="grid grid-cols-3 gap-6">

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">
              Financial Health Score
            </h2>
            <p className="text-3xl font-bold text-green-600 mt-2">
              72 / 100
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">
              Savings Buffer
            </h2>
            <p className="text-2xl mt-2">
              4.5 Months
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow">
            <h2 className="text-lg font-semibold">
              Alerts
            </h2>
            <p className="text-sm mt-2">
              Spending increased this month
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Dashboard;
