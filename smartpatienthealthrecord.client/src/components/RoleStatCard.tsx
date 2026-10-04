import type { LucideIcon } from "lucide-react";

interface RoleStatCardProps {
  title: string;
  value: string | number;
  detail: string;
  icon: LucideIcon;
  tone: "indigo" | "emerald" | "blue";
}

const tones = {
  indigo: "bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 glow-violet-sm",
  emerald: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 glow-emerald-sm",
  blue: "bg-sky-500/10 text-sky-400 border border-sky-500/25 glow-cyan-sm",
};

export default function RoleStatCard({ title, value, detail, icon: Icon, tone }: RoleStatCardProps) {
  return (
    <article className="rounded-2xl border border-white/[0.08] bg-[#131722] p-5 shadow-sm transition-all duration-200 hover:border-white/[0.16] hover:bg-[#161B28]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase font-mono">{title}</p>
          <p className="mt-2 text-2xl font-black tracking-tight text-white">{value}</p>
        </div>
        <span className={`rounded-xl p-3 shadow-sm ${tones[tone]}`}><Icon size={20} /></span>
      </div>
      <p className="mt-3 text-xs text-slate-400">{detail}</p>
    </article>
  );
}

