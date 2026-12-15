import { useQuery } from "@tanstack/react-query";
import { BadgeCheck, IndianRupee, KeyRound, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";
import { useCompany, usePageMeta } from "../../hooks/usePublic";
import { Empty, PageHeader, PageLoader } from "../../components/ui";
import { dateOnly, money } from "../../lib/format";

export function Offers() {
  usePageMeta("Offers & coupons", "Current Homigo offers and coupon codes for home services.");
  const { data, isLoading } = useQuery({ queryKey: ["offers"], queryFn: () => api.get("/offers/").then((r) => r.data) });
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <PageHeader title="Offers & coupons" subtitle="Apply the code at checkout" />
      {isLoading ? <PageLoader /> : !data.length ? <Empty title="No active offers right now" /> : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.map((o) => (
            <div key={o.id} className="card">
              <p className="text-lg font-bold">{o.title}</p>
              <p className="text-sm text-slate-600">{o.description}</p>
              <p className="mt-2 text-xs text-slate-500">
                {o.service_name ? `Valid on ${o.service_name}` : "Valid on all services"}{Number(o.min_order_value) > 0 && ` · Min order ${money(o.min_order_value)}`} · Till {dateOnly(o.valid_to)}
                {o.first_booking_only && " · First booking only"}
              </p>
              <p className="mt-3 inline-block rounded border-2 border-dashed border-brand-600 px-3 py-1 font-mono font-bold text-brand-700">{o.code}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function About() {
  usePageMeta("About us", "Homigo connects you with verified local service partners for home repair, cleaning, security, health at home and more.");
  const c = useCompany();
  const stats = useQuery({ queryKey: ["public-stats"], queryFn: () => api.get("/public/stats/").then((r) => r.data), staleTime: 600000 });
  const st = stats.data || {};
  const numbers = [
    [st.services, "services"],
    [st.verified_partners, "verified partners"],
    [st.verified_professionals, "verified professionals"],
    [st.bookings_completed, "jobs completed"],
  ].filter(([v]) => Number(v) > 0);
  const values = [
    [BadgeCheck, "Verified partners", "Business KYC, bank and licence checks before any partner goes live."],
    [ShieldCheck, "Verified professionals", "ID and police verification for every professional on a partner's team."],
    [IndianRupee, "Transparent pricing", "The full price is shown before you book. Extra work needs your approval."],
    [KeyRound, "OTP-secured jobs", "Work starts and ends only with the OTPs in your app."],
  ];
  return (
    <div>
      <section className="bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 text-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-20">
          <p className="text-sm font-semibold uppercase tracking-wider text-accent-500">About Homigo</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">One trusted local partner for every job at home.</h1>
          <p className="mt-5 max-w-2xl text-lg text-brand-100">
            Homigo is a door-to-door services marketplace. Every booking is handled by a verified local Area Partner and their team of
            checked professionals — home repair, cleaning and domestic help, security, health at home, events, daily essentials and more.
          </p>
          {numbers.length > 0 && (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {numbers.map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-white/10 p-4"><p className="text-3xl font-extrabold">{Number(v).toLocaleString("en-IN")}</p><p className="text-sm text-brand-100">{l}</p></div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-bold">Why people book with Homigo</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {values.map(([Icon, t, d]) => (
            <div key={t} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50"><Icon className="h-5 w-5 text-brand-600" /></span>
              <div><p className="font-semibold">{t}</p><p className="text-sm text-slate-500">{d}</p></div>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-200">
            <h3 className="font-semibold">For customers</h3>
            <p className="mt-2 text-sm text-slate-600">Pick a service, see the price, choose a time, and track the job until it's done — with a warranty on many services.</p>
            <Link to="/services" className="btn-primary mt-4">Book a service</Link>
          </div>
          <div className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-200">
            <h3 className="font-semibold">For service businesses</h3>
            <p className="mt-2 text-sm text-slate-600">Get bookings near you, manage your team and see clear earnings for every job.</p>
            <Link to="/partner/join" className="btn-secondary mt-4">Become a partner</Link>
          </div>
        </div>

        {(c.legalName || c.address || c.email || c.phone) && (
          <div className="mt-12 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
            <h3 className="font-semibold">Company details</h3>
            <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
              {c.legalName && <div><dt className="text-slate-500">Registered name</dt><dd className="font-medium">{c.legalName}</dd></div>}
              {c.address && <div><dt className="text-slate-500">Address</dt><dd className="font-medium">{c.address}</dd></div>}
              {c.gstin && <div><dt className="text-slate-500">GSTIN</dt><dd className="font-medium">{c.gstin}</dd></div>}
              {(c.email || c.phone) && <div><dt className="text-slate-500">Contact</dt><dd className="font-medium">{[c.phone, c.email].filter(Boolean).join(" · ")}</dd></div>}
            </dl>
          </div>
        )}
      </section>
    </div>
  );
}
