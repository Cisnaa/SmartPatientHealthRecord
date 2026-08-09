interface Props {
  title: string;
  value: string;
  icon: string;
}

export default function DashboardCard({
  title,
  value,
  icon,
}: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-6 hover:shadow-xl transition">

      <div className="text-4xl">
        {icon}
      </div>

      <h3 className="mt-5 text-gray-500">
        {title}
      </h3>

      <h1 className="text-3xl font-bold mt-2">
        {value}
      </h1>

    </div>
  );
}