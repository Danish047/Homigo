import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { api } from "../api/client";

/** Support contacts + company details, set by admin in Settings (support_phone, company_legal_name ...). */
export function useCompany() {
  const { data } = useQuery({
    queryKey: ["public-support"],
    queryFn: () => api.get("/public/support/").then((r) => r.data),
    staleTime: 600000,
  });
  const c = data || {};
  return {
    name: c.company_legal_name || "Homigo",
    legalName: c.company_legal_name || "",
    address: c.company_address || "",
    gstin: c.company_gstin || "",
    phone: c.support_phone || "",
    email: c.support_email || "",
    whatsapp: c.support_whatsapp || "",
    emergency: c.emergency_phone || "112",
    loaded: !!data,
  };
}

/** Admin-set policy numbers (cancellation fees, reschedule limits ...). */
export function usePolicyNumbers() {
  const { data } = useQuery({
    queryKey: ["public-policy"],
    queryFn: () => api.get("/public/policy/").then((r) => r.data),
    staleTime: 600000,
  });
  return data;
}

const SITE = "Homigo";
const DEFAULT_DESC = "Book verified plumbers, electricians, cleaners, maids, guards and more from the nearest verified partner in your area.";

/** Page <title> and meta description (SEO + clear browser tabs). */
export function usePageMeta(title, description) {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} | ${SITE}` : `${SITE} – Trusted home services at your doorstep`;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) {
      tag = document.createElement("meta");
      tag.name = "description";
      document.head.appendChild(tag);
    }
    const prevDesc = tag.content;
    tag.content = description || DEFAULT_DESC;
    return () => {
      document.title = prev;
      tag.content = prevDesc;
    };
  }, [title, description]);
}
