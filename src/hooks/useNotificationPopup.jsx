import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { api, listOf } from "../api/client";

const IMPORTANT = new Set(["document_rejected", "verification_decision", "no_pro_available", "cancel_compensation", "job_request", "job_assigned"]);

/** Partner 5 (and everyone): show new notifications as a popup, e.g. when the admin rejects a document. */
export default function useNotificationPopup(enabled = true) {
  const qc = useQueryClient();
  const seen = useRef(null);
  const { data } = useQuery({
    queryKey: ["unread"],
    queryFn: () => api.get("/notifications/unread-count/").then((r) => r.data),
    refetchInterval: 20000,
    enabled,
  });
  useEffect(() => {
    if (!data) return;
    const count = data.count;
    if (seen.current !== null && count > seen.current) {
      api.get(`/notifications/?page_size=${Math.min(count - seen.current, 5)}`).then((r) => {
        listOf(r.data).filter((n) => !n.read_at).forEach((n) => {
          const important = IMPORTANT.has(n.event);
          toast(
            (t) => (
              <div className="text-sm" onClick={() => toast.dismiss(t.id)}>
                <p className="font-semibold">{n.title}</p>
                <p className="text-slate-600">{n.message}</p>
              </div>
            ),
            { duration: important ? 12000 : 6000, icon: important ? "⚠️" : "🔔" },
          );
        });
        qc.invalidateQueries({ queryKey: ["notifications"] });
      }).catch(() => {});
    }
    seen.current = count;
  }, [data, qc]);
  return data?.count || 0;
}
