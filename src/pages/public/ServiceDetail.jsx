import { useMutation, useQuery } from "@tanstack/react-query";
import { BadgeCheck, BellRing, Briefcase, Check, CheckCircle2, Clock, MapPin, Minus, Plus, ShieldCheck, Star, Users, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { api, errorMessage } from "../../api/client";
import AddressForm from "../../components/AddressForm";
import PayModal from "../../components/PayModal";
import { Faq } from "../../components/Reveal";
import { ErrorBox, PageLoader } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useLocation2 } from "../../context/LocationContext";
import { usePageMeta } from "../../hooks/usePublic";
import { dateOnly, money, timeOnly, todayISO } from "../../lib/format";

function durationLabel(mins) {
  if (!mins) return null;
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr${h > 1 ? "s" : ""}`;
}

function Stars({ value, size = "h-4 w-4" }) {
  return (
    <span className="inline-flex" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className={`${size} ${i <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />)}
    </span>
  );
}

/** Customer reviews for this service (all partners), with a 5-to-1 star breakdown. */
function ServiceReviews({ id }) {
  const { data } = useQuery({ queryKey: ["service-reviews", id], queryFn: () => api.get(`/services/${id}/reviews/`).then((r) => r.data) });
  if (!data) return null;
  return (
    <div className="card" id="reviews">
      <h2 className="font-semibold">Customer reviews</h2>
      {!data.count ? (
        <p className="mt-2 text-sm text-slate-500">No reviews yet. Reviews come only from customers who completed a booking.</p>
      ) : (
        <>
          <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="text-center sm:w-32">
              <p className="text-4xl font-extrabold">{data.average}</p>
              <Stars value={data.average} />
              <p className="mt-1 text-xs text-slate-500">{data.count} review{data.count > 1 ? "s" : ""}</p>
            </div>
            <div className="flex-1 space-y-1">
              {Object.entries(data.breakdown).sort((a, b) => Number(b[0]) - Number(a[0])).map(([star, n]) => (
                <div key={star} className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="w-3">{star}</span><Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-amber-400" style={{ width: `${(n / data.count) * 100}%` }} /></div>
                  <span className="w-6 text-right">{n}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-5 divide-y">
            {data.reviews.map((r) => (
              <div key={r.id} className="py-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{r.customer}</p>
                  <span className="text-xs text-slate-400">{dateOnly(r.created_at)}</span>
                </div>
                <div className="mt-1 flex items-center gap-2"><Stars value={r.rating} size="h-3.5 w-3.5" /><span className="text-xs text-slate-500">· {r.partner}</span></div>
                <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
                {r.tags?.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{r.tags.map((t) => <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{t}</span>)}</div>}
                {r.reply && <p className="mt-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600"><b>Reply from {r.partner}:</b> {r.reply}</p>}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/** No live partner here yet: save a lead so the customer hears when the service starts (BRD unserved leads). */
function NotifyMe({ serviceId, serviceName, point, area, pincode, user }) {
  const [phone, setPhone] = useState(user?.phone || "");
  const [done, setDone] = useState(false);
  const m = useMutation({
    mutationFn: () => api.post(`/services/${serviceId}/notify-me/`, {
      phone, latitude: Number(point.lat).toFixed(6), longitude: Number(point.lng).toFixed(6), area, pincode: pincode || "",
    }),
    onSuccess: () => setDone(true),
    onError: (e) => toast.error(errorMessage(e)),
  });
  if (done) {
    return (
      <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        <p>Done! We'll message +91 {phone} as soon as {serviceName} is available near {area}.</p>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-dashed border-slate-300 p-5">
      <p className="flex items-center gap-2 font-semibold"><BellRing className="h-4 w-4 text-brand-600" /> Not available near {area} yet</p>
      <p className="mt-1 text-sm text-slate-500">We're adding verified partners in new areas. Leave your number and we'll tell you when {serviceName} starts here. You can also change the location at the top.</p>
      <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
        <div className="flex flex-1">
          <span className="flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm">+91</span>
          <input className="input rounded-l-none" type="tel" inputMode="numeric" placeholder="10-digit mobile number" value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} required pattern="[6-9][0-9]{9}" title="10-digit mobile number" />
        </div>
        <button className="btn-primary" disabled={m.isPending || phone.length !== 10}>{m.isPending ? "Saving…" : "Notify me"}</button>
      </form>
    </div>
  );
}

function PartnerCard({ p, selected, onSelect }) {
  return (
    <button onClick={onSelect} className={`w-full rounded-xl border p-4 text-left transition ${selected ? "border-brand-600 bg-brand-50 ring-2 ring-brand-100" : "border-slate-200 bg-white hover:border-slate-300"}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-1 font-semibold">{p.display_name} {p.verified && <BadgeCheck className="h-4 w-4 text-brand-600" />}</p>
          <p className="text-xs text-slate-500">{p.years_in_business} yrs experience · {p.languages}</p>
        </div>
        <span className="flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-bold text-white">
          <Star className="h-3 w-3 fill-white" /> {Number(p.rating_avg) ? Number(p.rating_avg).toFixed(1) : "New"}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
        <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {p.distance_km} km away</span>
        <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {p.verified_coworkers} verified pros</span>
        <span>{p.jobs_completed} jobs done</span>
        {Number(p.visit_charge) > 0 && <span className="font-medium text-slate-700">Visit charge {money(p.visit_charge)} (adjusted in bill)</span>}
      </div>
    </button>
  );
}

export default function ServiceDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const { location } = useLocation2();
  const isCustomer = user?.user_type === "customer";

  const [addressId, setAddressId] = useState(null);
  const [addrOpen, setAddrOpen] = useState(false);
  const [partnerId, setPartnerId] = useState(null);
  // "nearest" = send to the nearest verified pros, first to accept gets it (gap P1); "choose" = pick a provider
  const [visitOnly, setVisitOnly] = useState(false);
  const [qty, setQty] = useState({});
  const [day, setDay] = useState(todayISO());
  const [slot, setSlot] = useState(null);
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [paymentMode, setPaymentMode] = useState("cash");
  const [notes, setNotes] = useState("");
  const [bringKit, setBringKit] = useState(false); // gap C13 (only used when the service kit is optional)
  const [answers, setAnswers] = useState({});
  const [pay, setPay] = useState(null);

  const service = useQuery({ queryKey: ["service", id], queryFn: () => api.get(`/services/${id}/`).then((r) => r.data) });
  usePageMeta(service.data?.name, service.data ? `Book a verified ${service.data.name.toLowerCase()} near you. ${service.data.description || ""}`.trim() : undefined);
  const addresses = useQuery({ queryKey: ["addresses"], queryFn: () => api.get("/addresses/").then((r) => r.data), enabled: isCustomer });

  useEffect(() => {
    if (addresses.data?.length && !addressId) setAddressId((addresses.data.find((a) => a.is_default) || addresses.data[0]).id);
  }, [addresses.data, addressId]);

  const address = addresses.data?.find((a) => a.id === addressId);
  const point = address ? { lat: address.latitude, lng: address.longitude } : { lat: location.lat, lng: location.lng };

  const avail = useQuery({
    queryKey: ["availability", id, point.lat, point.lng],
    queryFn: () => api.get(`/services/${id}/availability/?lat=${point.lat}&lng=${point.lng}`).then((r) => r.data),
  });
  const options = useMemo(() => (avail.data?.available ? [avail.data.partner, ...avail.data.alternatives] : []), [avail.data]);
  const partner = options.find((p) => p.id === partnerId) || options[0];
  const available = !!avail.data?.available;
  // Prices come only from the chosen provider's own rate card (the nearest provider is chosen by default).
  const chosen = partner || null;
  const rows = chosen?.rate_card || [];
  const visitCharge = Number(chosen?.visit_charge || 0);

  useEffect(() => {
    setPartnerId(options[0]?.id || null);
    setQty({});
    setSlot(null);
    setVisitOnly(false);
  }, [options]);

  const items = visitOnly ? [] : Object.entries(qty).filter(([, q]) => q > 0).map(([sid, q]) => ({ service_item: Number(sid), quantity: q }));
  const ready = items.length > 0 || (visitOnly && visitCharge > 0);
  const notesOk = notes.trim().length >= 20;
  const duration = Math.max(
    items.reduce((sum, it) => sum + (service.data?.items.find((i) => i.id === it.service_item)?.duration_minutes || 60) * it.quantity, 0),
    60
  );

  const slots = useQuery({
    queryKey: ["slots", chosen?.id, point.lat, point.lng, id, day, duration],
    queryFn: () =>
      api.get(`/slots/?service_id=${id}&date=${day}&duration=${duration}&` + (chosen ? `partner_id=${chosen.id}` : `lat=${point.lat}&lng=${point.lng}`))
        .then((r) => r.data.slots),
    enabled: available && !!chosen,
  });
  const openSlots = (slots.data || []).filter((sl) => sl.reason !== "past"); // past = less than 1 hour from now

  // Customer 1: late in the day today has no bookable slot left, so jump to the next day
  useEffect(() => {
    if (slots.data && day === todayISO() && !slots.data.some((sl) => sl.available)) {
      setDay(todayISO(1));
      setSlot(null);
    }
  }, [slots.data, day]);

  const preview = useQuery({
    queryKey: ["preview", chosen?.id, JSON.stringify(items), appliedCoupon, bringKit],
    queryFn: () => api.post("/bookings/price-preview/", { service_id: Number(id), partner_id: chosen?.id ?? null, items, coupon_code: appliedCoupon, bring_supplies: bringKit }).then((r) => r.data),
    enabled: available && !!chosen && ready,
    retry: false,
  });

  useEffect(() => {
    if (preview.error && appliedCoupon) {
      toast.error(errorMessage(preview.error));
      setAppliedCoupon("");
    }
  }, [preview.error, appliedCoupon]);

  const book = useMutation({
    mutationFn: () =>
      api.post("/bookings/", {
        service_id: Number(id), partner_id: chosen?.id, address_id: addressId, items, scheduled_start: slot,
        payment_mode: paymentMode, coupon_code: appliedCoupon, notes, answers, bring_supplies: bringKit,
        booking_type: service.data.booking_types?.[0] === "instant" ? "scheduled" : service.data.booking_types?.[0] || "scheduled",
      }).then((r) => r.data),
    onSuccess: (b) => {
      if (b.payment_mode === "online") setPay(b);
      else {
        toast.success("Booking placed!");
        nav(`/bookings/${b.id}`);
      }
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  if (service.isLoading) return <PageLoader />;
  if (service.error) return <div className="mx-auto max-w-3xl p-6"><ErrorBox error={service.error} /></div>;
  const s = service.data;
  const days = Array.from({ length: 7 }, (_, i) => todayISO(i));
  const itemDurations = (s.items || []).map((i) => i.duration_minutes).filter(Boolean);
  const typical = itemDurations.length ? Math.min(...itemDurations) : null;
  const faqs = (s.faqs || []).map((f) => (Array.isArray(f) ? f : [f.q || f.question, f.a || f.answer])).filter(([q, a]) => q && a);
  const areaName = address ? address.city : location.name;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/services" className="text-sm text-brand-600">&larr; All services</Link>
      <div className="mt-3 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <div className="card">
            <p className="text-sm text-slate-500">{s.category_name}</p>
            <h1 className="text-2xl font-bold">{s.name}</h1>
            {s.description && <p className="mt-2 text-slate-600">{s.description}</p>}
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
              {s.warranty_days > 0 && <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4 text-emerald-600" /> {s.warranty_days}-day service warranty</span>}
              {typical && <span className="flex items-center gap-1"><Clock className="h-4 w-4 text-brand-600" /> From {durationLabel(typical)}</span>}
              <span className="flex items-center gap-1"><BadgeCheck className="h-4 w-4 text-brand-600" /> Verified professionals</span>
              {s.supplies_mode === "included" && <span className="flex items-center gap-1"><Briefcase className="h-4 w-4 text-brand-600" /> Pro brings the kit</span>}
              <a href="#reviews" className="flex items-center gap-1 hover:text-slate-900"><Star className="h-4 w-4 text-amber-500" /> Reviews</a>
            </div>
            {(s.inclusions?.length > 0 || s.exclusions?.length > 0) && (
              <div className="mt-5 grid gap-4 border-t pt-4 sm:grid-cols-2">
                {s.inclusions?.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-slate-900">What's included</p>
                    <ul className="mt-2 space-y-1.5">{s.inclusions.map((t) => <li key={t} className="flex gap-2 text-sm text-slate-600"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />{t}</li>)}</ul>
                  </div>
                )}
                {s.exclusions?.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Not included</p>
                    <ul className="mt-2 space-y-1.5">{s.exclusions.map((t) => <li key={t} className="flex gap-2 text-sm text-slate-600"><X className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />{t}</li>)}</ul>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">1. Service location</h2>
              {isCustomer && <button className="text-sm text-brand-600" onClick={() => setAddrOpen(true)}>+ Add address</button>}
            </div>
            {isCustomer && addresses.data?.length ? (
              <select className="input" value={addressId || ""} onChange={(e) => setAddressId(Number(e.target.value))}>
                {addresses.data.map((a) => <option key={a.id} value={a.id}>{a.label}: {a.line1}, {a.city} - {a.pincode}</option>)}
              </select>
            ) : (
              <p className="text-sm text-slate-600">Showing providers near <b>{location.name}</b>. {isCustomer ? "Add an address to book." : "Login to choose your exact address."}</p>
            )}
          </div>

          <div className="card">
            <h2 className="mb-3 font-semibold">2. Who should come?</h2>
            {avail.isLoading ? <PageLoader /> : !available ? (
              <NotifyMe serviceId={s.id} serviceName={s.name} point={point} area={areaName} pincode={address?.pincode} user={user} />
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">Each provider sets their own prices. The nearest one is selected — compare {options.length} nearby {options.length === 1 ? "provider" : "providers"} by distance, rating and price.</p>
                {options.map((p) => <PartnerCard key={p.id} p={p} selected={p.id === partner?.id} onSelect={() => { setPartnerId(p.id); setQty({}); setSlot(null); setVisitOnly(false); }} />)}
              </div>
            )}
          </div>

          {available && (
            <div className="card">
              <h2 className="mb-3 font-semibold">3. Select items</h2>
              {visitCharge > 0 && (
                <label className={`mb-3 flex items-start gap-2 rounded-lg border p-3 text-sm ${visitOnly ? "border-brand-600 bg-brand-50" : "border-slate-200"}`}>
                  <input type="checkbox" className="mt-1" checked={visitOnly} onChange={(e) => { setVisitOnly(e.target.checked); setSlot(null); }} />
                  <span><b>Not sure what is needed? Book a visit — {money(visitCharge)}</b><br />
                    <span className="text-slate-500">The professional checks the problem and prices the work from this provider's rate card. You approve it in the app before work starts. The visit charge is adjusted in the final bill; if you get no work done you pay only the visit charge.</span></span>
                </label>
              )}
              {!rows.length && <p className="py-3 text-sm text-slate-500">This provider has not added prices for this service yet.</p>}
              <div className={`divide-y ${visitOnly ? "pointer-events-none opacity-40" : ""}`}>
                {rows.map((r) => (
                  <div key={r.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium">{r.item_name}</p>
                      <p className="text-sm text-slate-500">{money(r.price)} / {r.unit_label}</p>
                    </div>
                    {qty[r.service_item] ? (
                      <div className="flex items-center gap-2">
                        <button className="btn-secondary btn-sm" onClick={() => setQty({ ...qty, [r.service_item]: qty[r.service_item] - 1 })} aria-label="Less"><Minus className="h-3 w-3" /></button>
                        <span className="w-6 text-center font-semibold">{qty[r.service_item]}</span>
                        <button className="btn-secondary btn-sm" onClick={() => setQty({ ...qty, [r.service_item]: qty[r.service_item] + 1 })} aria-label="More"><Plus className="h-3 w-3" /></button>
                      </div>
                    ) : (
                      <button className="btn-secondary btn-sm" onClick={() => setQty({ ...qty, [r.service_item]: 1 })}>Add</button>
                    )}
                  </div>
                ))}
              </div>
              {s.questions?.length > 0 && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {s.questions.map((q) => (
                    <div key={q.key}>
                      <label className="label">{q.label}</label>
                      <select className="input" value={answers[q.key] || ""} onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })}>
                        <option value="">Select</option>
                        {(q.options || []).map((o) => <option key={o}>{o}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {available && s.supplies_mode !== "none" && s.supplies_list?.length > 0 && (
            <div className="card border-emerald-200 bg-emerald-50/50">
              <h2 className="mb-2 flex items-center gap-2 font-semibold"><Briefcase className="h-4 w-4 text-emerald-700" /> Supplies kit</h2>
              {s.supplies_mode === "included" ? (
                <p className="text-sm text-slate-700">The professional brings everything needed{Number(s.supplies_charge) > 0 ? ` (kit charge ${money(s.supplies_charge)})` : " — no extra charge"}. You don't need to arrange anything.</p>
              ) : (
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-1" checked={bringKit} onChange={(e) => setBringKit(e.target.checked)} />
                  <span>Ask the professional to bring the kit{Number(s.supplies_charge) > 0 ? ` (+${money(s.supplies_charge)})` : ""}</span>
                </label>
              )}
              <p className="mt-2 text-xs text-slate-500">Kit: {s.supplies_list.join(" · ")}</p>
            </div>
          )}

          {available && ready && (
            <div className="card">
              <h2 className="mb-3 font-semibold">4. Pick a date & time</h2>
              <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
                {days.map((d) => {
                  const dt = new Date(d + "T00:00:00");
                  return (
                    <button key={d} onClick={() => { setDay(d); setSlot(null); }} className={`min-w-[64px] rounded-lg border px-3 py-2 text-center ${d === day ? "border-brand-600 bg-brand-600 text-white" : "border-slate-200 bg-white"}`}>
                      <p className="text-xs">{dt.toLocaleDateString("en-IN", { weekday: "short" })}</p>
                      <p className="font-bold">{dt.getDate()}</p>
                    </button>
                  );
                })}
              </div>
              {slots.isLoading ? <PageLoader /> : (
                openSlots.length ? (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                    {openSlots.map((sl) => (
                      <button key={sl.start} disabled={!sl.available} onClick={() => setSlot(sl.start)} title={sl.available ? "" : "All professionals are busy at this time"}
                        className={`rounded-lg border px-2 py-2 text-sm ${slot === sl.start ? "border-brand-600 bg-brand-50 font-semibold text-brand-700" : "border-slate-200"} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}>
                        {timeOnly(sl.start)}{!sl.available && <span className="block text-[10px]">Full</span>}
                      </button>
                    ))}
                  </div>
                ) : <p className="text-sm text-slate-500">No time left on this day (bookings open at least 1 hour ahead). Pick another day.</p>
              )}
              <label className="label mt-4">Describe the work needed *</label>
              <textarea className={`input ${notes && !notesOk ? "border-red-400" : ""}`} rows={3} required
                placeholder="What is the problem and what should be done? e.g. Kitchen sink pipe leaking under the basin, needs a new washer. 2nd floor, gate 3."
                value={notes} onChange={(e) => setNotes(e.target.value)} />
              <p className={`mt-1 text-xs ${notesOk ? "text-slate-400" : "text-red-600"}`}>{notesOk ? "Thanks — this helps the professional come prepared." : `Please write at least 20 characters (${notes.trim().length}/20).`}</p>
            </div>
          )}

          <ServiceReviews id={id} />

          {faqs.length > 0 && (
            <div>
              <h2 className="mb-3 font-semibold">Questions about {s.name.toLowerCase()}</h2>
              <Faq items={faqs} />
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <div className="card space-y-4">
            <h2 className="font-semibold">Booking summary</h2>
            {!ready ? <p className="text-sm text-slate-500">Add items{visitCharge > 0 ? " or book a visit" : ""} to see the price.</p> : preview.isLoading ? <PageLoader /> : preview.data ? (
              <div className="space-y-1 text-sm">
                {preview.data.lines.map((l) => <div key={l.service_item} className="flex justify-between"><span>{l.name} x{l.quantity}</span><span>{money(l.total)}</span></div>)}
                {Number(preview.data.visit_charge) > 0 && (
                  <div className="flex justify-between"><span>Visit charge {money(preview.data.visit_charge)}{Number(preview.data.visit_charge_due) === 0 ? " (adjusted in work)" : ""}</span><span>{money(preview.data.visit_charge_due)}</span></div>
                )}
                {visitOnly && <p className="text-xs text-slate-500">Work found on site is added from the rate card after your approval; the visit charge is adjusted in it.</p>}
                {preview.data.bring_supplies && <div className="flex justify-between"><span>Supplies kit</span><span>{Number(preview.data.supplies_charge) > 0 ? money(preview.data.supplies_charge) : "Included"}</span></div>}
                {Number(preview.data.discount) > 0 && <div className="flex justify-between text-emerald-700"><span>Discount ({preview.data.coupon})</span><span>-{money(preview.data.discount)}</span></div>}
                <div className="flex justify-between text-slate-500"><span>Convenience fee</span><span>{money(preview.data.convenience_fee)}</span></div>
                <div className="flex justify-between text-slate-500"><span>Taxes</span><span>{money(preview.data.tax)}</span></div>
                {Number(preview.data.previous_dues) > 0 && <div className="flex justify-between text-amber-700"><span>Earlier cancellation fee</span><span>{money(preview.data.previous_dues)}</span></div>}
                <div className="flex justify-between border-t pt-2 text-base font-bold"><span>Total</span><span>{money(preview.data.total)}</span></div>
              </div>
            ) : null}
            <div className="flex gap-2">
              <input className="input" placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} />
              <button className="btn-secondary" disabled={!coupon || !ready} onClick={() => setAppliedCoupon(coupon)}>Apply</button>
            </div>
            <div className="space-y-2 text-sm">
              <label className="flex items-center gap-2"><input type="radio" checked={paymentMode === "cash"} onChange={() => setPaymentMode("cash")} /> Pay after service (cash / UPI)</label>
              <label className="flex items-center gap-2"><input type="radio" checked={paymentMode === "online"} onChange={() => setPaymentMode("online")} /> Pay online now</label>
            </div>
            {!user ? (
              <Link to={`/login?next=/services/${id}`} className="btn-primary w-full">Login to book</Link>
            ) : !isCustomer ? (
              <p className="text-sm text-amber-700">Please use a customer account to book.</p>
            ) : (
              <button className="btn-primary w-full" disabled={!slot || !ready || !addressId || !notesOk || book.isPending} onClick={() => book.mutate()}>
                {book.isPending ? "Booking..." : !addressId ? "Add an address" : !ready ? "Select items" : !slot ? "Select a slot" : !notesOk ? "Describe the work" : "Confirm booking"}
              </button>
            )}
          </div>
        </div>
      </div>
      {addrOpen && <AddressForm open onClose={() => setAddrOpen(false)} onSaved={(a) => setAddressId(a.id)} />}
      {pay && <PayModal open purpose="booking" refId={pay.id} amount={pay.total} onClose={() => nav(`/bookings/${pay.id}`)} onPaid={() => nav(`/bookings/${pay.id}`)} />}
    </div>
  );
}
