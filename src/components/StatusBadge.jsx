const styles = {
  confirmed: 'bg-success/10 text-success', pending: 'bg-z-yellow/15 text-z-yellow', cancelled: 'bg-z-red/10 text-z-red',
  completed: 'bg-slate-200 text-slate-600', rescheduled: 'bg-z-cyan/15 text-z-cyan',
};
export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status]}`}>{status}</span>;
}
