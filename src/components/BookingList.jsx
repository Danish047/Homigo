import { useQuery } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, listOf } from "../api/client";
import { dateTime, money } from "../lib/format";
import { Badge, DataTable, PageHeader, PageLoader, Tabs } from "./ui";

export default function BookingList({ title = "Bookings", basePath, showCustomer, showPartner, statusFilter }) {
  const nav = useNavigate();
  // Filters live in the URL so dashboard cards can open a filtered list (e.g. ?bucket=today, ?status=cancelled)
  const [params, setParams] = useSearchParams();
  const bucket = params.get("bucket") || (params.get("status") ? "all" : "upcoming");
  const status = params.get("status") || "";
  const setFilter = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v);
    else next.delete(k);
    setParams(next, { replace: true });
  };
  const setBucket = (v) => setFilter("bucket", v);
  const setStatus = (v) => setFilter("status", v);
  const { data, isLoading } = useQuery({
    queryKey: ["bookings", bucket, status],
    queryFn: () => api.get(`/bookings/?page_size=100${bucket !== "all" ? `&bucket=${bucket}` : ""}${status ? `&status=${status}` : ""}`).then((r) => listOf(r.data)),
    refetchInterval: 20000,
  });
  const columns = [
    { key: "booking_no", label: "Booking", render: (b) => <span className="font-mono text-xs font-semibold">{b.booking_no}</span> },
    { key: "service_name", label: "Service" },
    ...(showCustomer ? [{ key: "customer_name", label: "Customer" }] : []),
    ...(showPartner ? [{ key: "partner_name", label: "Provider", render: (b) => b.partner_name || <span className="text-amber-700">Finding a pro…</span> }] : []),
    { key: "scheduled_start", label: "When", render: (b) => dateTime(b.scheduled_start) },
    { key: "total", label: "Amount", render: (b) => money(b.total) },
    ...(listOf(data).some((b) => b.platform_earning)
      ? [{ key: "platform_earning", label: "My earning", render: (b) => b.platform_earning && <span className={b.platform_earning.final ? "font-semibold text-emerald-700" : "text-slate-500"} title={b.platform_earning.final ? "Final" : "Estimated until completion"}>{money(b.platform_earning.total)}{b.platform_earning.final ? "" : "*"}</span> }]
      : []),
    { key: "status", label: "Status", render: (b) => <Badge status={b.status} /> },
  ];
  return (
    <div>
      <PageHeader title={title} actions={statusFilter && (
        <select className="input w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {["payment_pending", "searching", "pending_acceptance", "confirmed", "assigned", "on_the_way", "arrived", "in_progress", "completion_requested", "completed", "cancelled", "no_show"].map((s) => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
      )} />
      <Tabs tabs={["upcoming", "today", "completed", "cancelled", "all"]} value={bucket} onChange={setBucket} />
      {listOf(data).some((b) => b.platform_earning && !b.platform_earning.final) && <p className="mb-2 text-xs text-slate-500">* estimated until the booking is completed</p>}
      {isLoading ? <PageLoader /> : <DataTable columns={columns} rows={listOf(data)} onRowClick={(b) => nav(`${basePath}/${b.id}`)} empty="No bookings here" />}
    </div>
  );
}
