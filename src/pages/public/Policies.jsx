import { Link, NavLink } from "react-router-dom";
import { useCompany, usePageMeta, usePolicyNumbers } from "../../hooks/usePublic";

const UPDATED = "15 December 2026";

const LEGAL_PAGES = [
  ["/terms", "Terms & Conditions"],
  ["/privacy", "Privacy Policy"],
  ["/refund-policy", "Cancellation & Refund"],
];

function LegalLayout({ title, intro, sections }) {
  usePageMeta(title, intro);
  return (
    <div className="bg-slate-50">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-600">Legal</p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-slate-600">{intro}</p>
          <p className="mt-2 text-xs text-slate-400">Last updated: {UPDATED}</p>
        </div>
      </div>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 lg:grid-cols-[220px,1fr]">
        <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <nav className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-1" aria-label="Legal pages">
            {LEGAL_PAGES.map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-brand-50 text-brand-700" : "text-slate-600 hover:bg-white"}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-6 hidden lg:block">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">On this page</p>
            {sections.map((s, i) => (
              <a key={s.title} href={`#s${i + 1}`} className="block rounded px-3 py-1 text-sm text-slate-500 hover:text-slate-900">{i + 1}. {s.title}</a>
            ))}
          </div>
        </aside>
        <article className="min-w-0 space-y-8 rounded-2xl bg-white p-6 ring-1 ring-slate-200 sm:p-10">
          {sections.map((s, i) => (
            <section key={s.title} id={`s${i + 1}`} className="scroll-mt-24">
              <h2 className="text-lg font-bold text-slate-900">{i + 1}. {s.title}</h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700">{s.body}</div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}

const Ul = ({ items }) => (
  <ul className="list-disc space-y-1.5 pl-5">{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
);

function ContactLine() {
  const c = useCompany();
  return (
    <p>
      Questions? <Link to="/contact" className="font-semibold text-brand-600 hover:underline">Contact us</Link>
      {c.email && <> or write to <a href={`mailto:${c.email}`} className="font-semibold text-brand-600 hover:underline">{c.email}</a></>}
      {c.phone && <> or call <a href={`tel:${c.phone}`} className="font-semibold text-brand-600 hover:underline">{c.phone}</a></>}.
    </p>
  );
}

function Who() {
  const c = useCompany();
  return c.legalName ? <>{c.legalName}{c.address ? `, ${c.address}` : ""} (“Homigo”, “we”)</> : <>Homigo (“we”)</>;
}

/* ------------------------------------------------------------------ */
export function Terms() {
  const sections = [
    {
      title: "About Homigo",
      body: (
        <>
          <p>These terms apply when you use the Homigo website or apps run by <Who />. By logging in or booking you agree to them.</p>
          <p>Homigo is a marketplace. Services are carried out by independent, verified local service businesses (“Partners”) and their professionals. Homigo verifies Partners, shows their prices, takes bookings and payments, and helps when something goes wrong.</p>
        </>
      ),
    },
    {
      title: "Your account",
      body: (
        <Ul items={[
          "You log in with your mobile number and a one-time password (OTP). Keep your phone and OTPs private.",
          "Give correct details — name, address and the exact location pin — so the professional can reach you.",
          "You must be 18 or older to book. You are responsible for bookings made from your account.",
          "You can delete your account any time from My account. Past bookings and invoices are kept without your name and phone, as tax law requires.",
        ]} />
      ),
    },
    {
      title: "Bookings and prices",
      body: (
        <Ul items={[
          "Each Partner sets its own prices. You see the full price — items, visit charge, kit charge, convenience fee and taxes — before you confirm.",
          "A booking is confirmed when the Partner accepts it. If they cannot, we try the next nearest Partner or cancel with a full refund.",
          "Extra work or material is added only after you approve it in the app. Nothing unapproved is billed.",
          "The professional starts and finishes the job only with the OTPs shown in your app. Share them only when the professional is at your door and when the work is done.",
          "Visit-charge services: the visit charge is adjusted against the work; if no work is done, only the visit charge is payable.",
        ]} />
      ),
    },
    {
      title: "Payments",
      body: (
        <Ul items={[
          "Pay online at booking, or after the service by cash or UPI where the Partner allows it.",
          "Online payments are processed by our payment partner. We do not store your card or bank details.",
          "Tips go 100% to the professional.",
          "Cancellation fees, refunds and reschedules follow our Cancellation & Refund Policy.",
        ]} />
      ),
    },
    {
      title: "Warranty and complaints",
      body: (
        <>
          <p>Services with a warranty show the number of days on the service page. If the same problem comes back within that time, request a free rework from the booking; the same Partner comes back at no cost.</p>
          <p>For any other issue, use “Get help” on the booking or contact support. Please raise problems within 48 hours of the job.</p>
        </>
      ),
    },
    {
      title: "What we expect from you",
      body: (
        <Ul items={[
          "Treat professionals with respect and keep the work area safe.",
          "Do not ask professionals to work outside the app or pay them outside the bill (tips through the app are welcome).",
          "Reviews must be honest and about your own booking.",
          "We may suspend accounts that misuse the platform, abuse professionals or do not pay dues.",
        ]} />
      ),
    },
    {
      title: "Responsibility",
      body: (
        <>
          <p>Partners are responsible for the quality and safety of their work. We verify them and help resolve problems, refunds and reworks as described in these terms.</p>
          <p>To the extent the law allows, our liability for any booking is limited to the amount you paid for that booking. Nothing in these terms limits your rights under the Consumer Protection Act, 2019.</p>
        </>
      ),
    },
    {
      title: "Changes and law",
      body: (
        <>
          <p>We may update these terms. The date at the top shows the latest version; important changes are shown in the app.</p>
          <p>These terms are governed by the laws of India.</p>
          <ContactLine />
        </>
      ),
    },
  ];
  return <LegalLayout title="Terms & Conditions" intro="The rules for booking and using Homigo, in plain language." sections={sections} />;
}

/* ------------------------------------------------------------------ */
export function Privacy() {
  const c = useCompany();
  const sections = [
    {
      title: "Who we are",
      body: <p><Who /> runs Homigo. This policy explains what personal data we collect, why, and the choices you have, as required by the Digital Personal Data Protection Act, 2023.</p>,
    },
    {
      title: "What we collect",
      body: (
        <Ul items={[
          "Account: mobile number, name, and optionally email, gender and language.",
          "Addresses: the address and map location you save for bookings.",
          "Bookings: services, times, bills, OTP use, ratings, reviews, tips and support messages.",
          "Payments: payment status and reference numbers from our payment partner (no card or bank details).",
          "Device: approximate location when you allow it, to find Partners near you.",
          "Partners and professionals: business details, KYC documents and bank details needed for verification and payouts.",
        ]} />
      ),
    },
    {
      title: "Why we use it",
      body: (
        <Ul items={[
          "To log you in, take bookings and send booking updates.",
          "To find the nearest Partner and share the job details with them.",
          "To bill, pay Partners, process refunds and keep tax records.",
          "To handle complaints, warranty reworks, safety issues and fraud.",
          "With your consent only: WhatsApp booking updates and offers. You can turn these off any time in My account.",
        ]} />
      ),
    },
    {
      title: "Who we share it with",
      body: (
        <Ul items={[
          "The Partner who accepts your booking and the professional assigned to it: your name, address and job details. Professionals see only a masked phone number.",
          "Service providers that help us run Homigo: SMS, payments, hosting and storage, under contracts that protect your data.",
          "Government authorities when the law requires it.",
          "We do not sell your personal data.",
        ]} />
      ),
    },
    {
      title: "How long we keep it",
      body: <p>We keep your account data while your account is active. If you delete your account, we remove your name, phone, email and saved addresses. Booking and invoice records are kept without them for as long as tax and accounting laws require.</p>,
    },
    {
      title: "Your rights",
      body: (
        <Ul items={[
          "See and correct your details in My account.",
          "Withdraw consent for WhatsApp updates in My account.",
          "Delete your account from My account (open bookings and dues must be cleared first).",
          "Raise a grievance with us using the details below; if not resolved, you may approach the Data Protection Board of India.",
        ]} />
      ),
    },
    {
      title: "Security",
      body: <p>Data is sent over encrypted connections. KYC documents are private and opened only through short-lived links by the verification team. Access inside Homigo is limited by role.</p>,
    },
    {
      title: "Contact and grievances",
      body: (
        <>
          <p>For privacy questions or grievances{c.email ? <> write to <a href={`mailto:${c.email}`} className="font-semibold text-brand-600 hover:underline">{c.email}</a></> : " use the Contact page"}.</p>
          <ContactLine />
        </>
      ),
    },
  ];
  return <LegalLayout title="Privacy Policy" intro="What we collect, why, who sees it, and how to control it." sections={sections} />;
}

/* ------------------------------------------------------------------ */
export function RefundPolicy() {
  const n = usePolicyNumbers() || {};
  const v = (k, fallback) => (n[k] !== undefined && n[k] !== null ? n[k] : fallback);
  const rs = (x) => `₹${Number(x).toLocaleString("en-IN")}`;
  const rows = [
    [`Before the Partner accepts, or more than ${v("free_cancel_hours", 4)} hours before the slot`, "Free"],
    [`Less than ${v("free_cancel_hours", 4)} hours before the slot, professional not yet on the way`, rs(v("late_cancel_fee", 99))],
    ["Professional is on the way", `Visit charge or ${v("late_cancel_percent_on_the_way", 20)}% of the job value, whichever is higher`],
    ["Professional has arrived, or you are not available (no-show)", `Visit charge or ${v("late_cancel_percent_arrived", 40)}% of the job value, whichever is higher`],
    [`Professional is more than ${v("coworker_late_grace_minutes", 30)} minutes late`, "Free"],
    ["Partner or Homigo cancels", "Free, full refund"],
  ];
  const sections = [
    {
      title: "Cancelling a booking",
      body: (
        <>
          <p>Cancel from My bookings. The app always shows the fee before you confirm.</p>
          <div className="overflow-hidden rounded-xl ring-1 ring-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-500"><tr><th className="px-4 py-2 font-semibold">When</th><th className="px-4 py-2 font-semibold">Fee</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map(([a, b]) => <tr key={a}><td className="px-4 py-2.5">{a}</td><td className="px-4 py-2.5 font-medium text-slate-900">{b}</td></tr>)}
              </tbody>
            </table>
          </div>
          <p>A cancellation fee is never more than {rs(v("late_cancel_fee_cap", 500))}. Most of it goes to the Partner for the professional's lost time.</p>
          <p>If the freed slot is given to another customer, {v("backfill_refund_percent", 50)}% of your fee is returned.</p>
        </>
      ),
    },
    {
      title: "Rescheduling",
      body: <p>You can move a booking to another time for free up to {v("reschedule_free_count", 2)} times, until {v("reschedule_min_hours", 2)} hours before the slot. After that, cancel as above and book again.</p>,
    },
    {
      title: "Refunds",
      body: (
        <Ul items={[
          "Online payments are refunded to the same card, UPI or bank account you paid from.",
          "Banks usually show the refund within 5–7 working days after we process it.",
          "For prepaid bookings, any cancellation fee is kept from the payment and the rest is refunded.",
          "For pay-after-service bookings, a fee is paid at the time of cancelling; if you were not available (no-show), it is added to your next booking.",
        ]} />
      ),
    },
    {
      title: "Problems with the work",
      body: (
        <Ul items={[
          "Covered by warranty: request a free rework from the completed booking within the warranty days shown on the service page.",
          "Anything else: use “Get help” on the booking within 48 hours. We look into it and arrange a fix or a refund where the service was not delivered as booked.",
          "Extra work you did not approve is never billed.",
        ]} />
      ),
    },
    {
      title: "Other charges",
      body: <p>The convenience fee ({rs(v("convenience_fee", 29))} at present) is refunded when the booking is cancelled free of charge.</p>,
    },
    { title: "Contact", body: <ContactLine /> },
  ];
  return <LegalLayout title="Cancellation & Refund Policy" intro="What it costs to cancel or reschedule, and how refunds work." sections={sections} />;
}
