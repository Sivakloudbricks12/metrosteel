import { motion } from "framer-motion";
import { TrendingUp, CheckCircle2, Clock, FileCheck2 } from "lucide-react";

interface StatsCardProps {
  total: number;
  approvedValue: number;
  pending: number;
  conversion: number;
  active: number;
}

const fmtCompact = (v: number) => {
  if (v >= 1e7) return `₹${(v / 1e7).toFixed(2)}Cr`;
  if (v >= 1e5) return `₹${(v / 1e5).toFixed(2)}L`;
  if (v >= 1e3) return `₹${(v / 1e3).toFixed(1)}K`;
  return `₹${v}`;
};

export function QuotationStatsCards({
  total,
  approvedValue,
  pending,
  conversion,
  active,
}: StatsCardProps) {
  const cards = [
    {
      label: "Pipeline value",
      value: fmtCompact(total),
      hint: "All open & closed",
      icon: TrendingUp,
      bg: "bg-gradient-to-br from-success-400 to-teal-500",
      textColor: "text-black",
      glow: "shadow-primary-500/20",
    },
    {
      label: "Won value",
      value: fmtCompact(approvedValue),
      hint: `${conversion}% conversion`,
      icon: CheckCircle2,
      bg: "bg-gradient-to-br from-success-400 to-teal-500",
      textColor: "text-success-600",
      glow: "shadow-success-500/20",
    },
    {
      label: "Awaiting response",
      value: String(pending),
      hint: "Sent / viewed",
      icon: Clock,
      bg: "bg-gradient-to-br from-danger-500 to-pink-600",
      textColor: "text-warning-600",
      glow: "shadow-warning-500/20",
    },
    {
      label: "Active quotes",
      value: String(active),
      hint: "All statuses",
      icon: FileCheck2,
      bg: "bg-gradient-to-br from-danger-500 to-pink-600",
      textColor: "text-danger-600",
      glow: "shadow-danger-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((stat, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="group relative bg-white p-6 rounded-[24px] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-500 overflow-hidden hover:-translate-y-1"
        >
          <div
            className={`absolute top-0 right-0 w-32 h-32 opacity-10 rounded-full blur-3xl -mr-10 -mt-10 ${stat.bg}`}
          />
          <div className="relative flex items-start justify-between">
            <div className="space-y-4">
              <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
                {stat.label}
              </p>
              <div>
                <p className="text-3xl font-black text-slate-900 tracking-tight">
                  {stat.value}
                </p>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${stat.bg}`} />
                  <p className={`text-xs font-bold ${stat.textColor}`}>
                    {stat.hint}
                  </p>
                </div>
              </div>
            </div>
            <div
              className={`p-3.5 rounded-2xl ${stat.bg} shadow-lg ${stat.glow} text-white group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500`}
            >
              <stat.icon size={22} strokeWidth={2.5} />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
