import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, HelpCircle, Mail, MapPin, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { api, errorMessage } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { useCompany, usePageMeta } from "../../hooks/usePublic";

const TOPICS = [["booking", "A booking"], ["partner", "Becoming a partner"], ["feedback", "Feedback"], ["other", "Something else"]];

function Channel({ icon: Icon, title, text, href, cta }) {
  return (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
      className="flex items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-brand-300">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50"><Icon className="h-5 w-5 text-brand-600" /></span>
      <div className="min-w-0">
        <p className="font-semibold text-slate-900">{title}</p>
        <p className="truncate text-sm text-slate-500">{text}</p>
        <p className="mt-1 text-sm font-semibold text-brand-600">{cta}</p>
      </div>
    </a>
  );
}

export default function Contact() {
  usePageMeta("Contact us", "Reach Homigo support by phone, WhatsApp, email or the contact form.");
  const c = useCompany();
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.full_name || "", phone: user?.phone || "", email: "", topic: "booking", message: "" });
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: k === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value }));
  const send = useMutation({
    mutationFn: () => api.post("/public/contact/", form),
    onSuccess: () => setSent(true),
    onError: (e) => toast.error(errorMessage(e)),
  });
  const wa = c.whatsapp.replace(/\D/g, "");

  return (
    <div className="bg-slate-50">
      <section className="bg-gradient-to-br from-brand-900 to-brand-700 text-white">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:py-14">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-200">Contact</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">We're here to help.</h1>
          <p className="mt-3 max-w-xl text-brand-100">For a booking, the fastest way is “Get help” on the booking itself — it already has all the details.</p>
          {user?.user_type === "customer" && <Link to="/bookings" className="mt-5 inline-flex rounded-xl bg-white px-4 py-2 text-sm font-semibold text-brand-700">Open my bookings</Link>}
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-5">
        <div className="space-y-3 lg:col-span-2">
          {c.phone && <Channel icon={Phone} title="Call support" text={c.phone} href={`tel:${c.phone}`} cta="Call now" />}
          {wa && <Channel icon={MessageCircle} title="WhatsApp" text={c.whatsapp} href={`https://wa.me/${wa.length === 10 ? "91" + wa : wa}`} cta="Chat on WhatsApp" />}
          {c.email && <Channel icon={Mail} title="Email" text={c.email} href={`mailto:${c.email}`} cta="Write to us" />}
          <Link to="/faq" className="flex items-start gap-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 transition hover:ring-brand-300">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50"><HelpCircle className="h-5 w-5 text-brand-600" /></span>
            <div><p className="font-semibold text-slate-900">FAQs</p><p className="text-sm text-slate-500">Quick answers about bookings, payments and partners.</p></div>
          </Link>
          <div className="flex items-start gap-3 rounded-2xl bg-red-50 p-5 text-sm text-red-800 ring-1 ring-red-100">
            <ShieldAlert className="h-5 w-5 shrink-0" />
            <p>Feeling unsafe during a job? Call <a href={`tel:${c.emergency}`} className="font-bold underline">{c.emergency}</a> right away, then tell us.</p>
          </div>
          {(c.legalName || c.address) && (
            <div className="flex items-start gap-3 px-1 pt-2 text-sm text-slate-500">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{c.legalName}{c.legalName && c.address && <br />}{c.address}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <p className="mt-3 text-lg font-semibold">Message sent</p>
                <p className="mt-1 text-sm text-slate-500">Our team will call or message you on +91 {form.phone}.</p>
                <button className="btn-secondary mt-6" onClick={() => { setSent(false); setForm((f) => ({ ...f, message: "" })); }}>Send another message</button>
              </div>
            ) : (
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); send.mutate(); }}>
                <h2 className="text-xl font-bold">Send us a message</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><label className="label" htmlFor="c-name">Your name</label><input id="c-name" className="input" value={form.name} onChange={set("name")} required maxLength={100} /></div>
                  <div>
                    <label className="label" htmlFor="c-phone">Mobile number</label>
                    <div className="flex"><span className="flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm">+91</span>
                      <input id="c-phone" className="input rounded-l-none" type="tel" inputMode="numeric" value={form.phone} onChange={set("phone")} required pattern="[6-9][0-9]{9}" title="10-digit mobile number" /></div>
                  </div>
                </div>
                <div><label className="label" htmlFor="c-email">Email <span className="font-normal text-slate-400">(optional)</span></label><input id="c-email" className="input" type="email" value={form.email} onChange={set("email")} /></div>
                <div>
                  <p className="label">About</p>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map(([k, l]) => (
                      <button type="button" key={k} onClick={() => setForm((f) => ({ ...f, topic: k }))}
                        className={`rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${form.topic === k ? "bg-brand-600 text-white ring-brand-600" : "bg-white text-slate-600 ring-slate-300 hover:bg-slate-50"}`}>{l}</button>
                    ))}
                  </div>
                </div>
                <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" className="input min-h-32" value={form.message} onChange={set("message")} required maxLength={2000} placeholder={form.topic === "booking" ? "Booking number (e.g. HG2612…) and what happened" : "How can we help?"} /></div>
                <button className="btn-primary w-full py-3" disabled={send.isPending}>{send.isPending ? "Sending…" : "Send message"}</button>
                <p className="text-center text-xs text-slate-400">We use these details only to reply to you. See our <Link to="/privacy" className="underline">Privacy Policy</Link>.</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
