export default function QuickActions() {
  const actions = [
    "📁 View Records",
    "💊 Prescriptions",
    "🧪 Lab Reports",
    "📅 Appointments",
    "🤖 AI Summary",
    "📤 Share Records",
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md p-6">

      <h2 className="text-xl font-bold mb-5">
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 gap-4">

        {actions.map((action) => (
          <button
            key={action}
            className="bg-blue-600 text-white rounded-xl py-3 hover:bg-blue-700 transition"
          >
            {action}
          </button>
        ))}

      </div>

    </div>
  );
}