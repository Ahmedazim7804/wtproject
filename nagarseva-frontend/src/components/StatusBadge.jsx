import { statusLabel } from "../lib/api";

const classMap = {
  reported: "bg-red-100 text-red-800",
  inprogress: "bg-amber-100 text-amber-800",
  fixed: "bg-emerald-100 text-emerald-800",
  rejected: "bg-stone-200 text-stone-700",
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${classMap[status] || "bg-stone-100 text-stone-600"}`}
    >
      {statusLabel[status] || status}
    </span>
  );
}
