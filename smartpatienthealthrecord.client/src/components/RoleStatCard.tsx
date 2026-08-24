import type { LucideIcon } from "lucide-react";

interface RoleStatCardProps {
  title: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone: "indigo" | "emerald" | "blue";
}

const tones = {
  indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  blue: "bg-blue-50 text-blue-600 ring-blue-100",
};

export default function RoleStatCard({ title, value, detail, icon: Icon, tone }: RoleStatCardProps) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div><p className="text-sm font-medium text-slate-500">{title}</p><p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p></div>
        <span className={`rounded-xl p-3 ring-1 ${tones[tone]}`}><Icon size={21} /></span>
      </div>
      <p className="mt-3 text-xs text-slate-500">{detail}</p>
    </article>
  );
}
