import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Bell, Building2, CheckCircle2, Eye, EyeOff, FileText, IndianRupee, KeyRound,
  Lock, Rocket, Smartphone, Users, Wallet,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { api, errorMessage } from "../../api/client";
import { homePathFor, useAuth } from "../../context/AuthContext";
import { usePageMeta } from "../../hooks/usePublic";
import { iconFor } from "../../lib/icons";
import GoogleButton from "../../components/GoogleButton";

const RESEND_AFTER = 30; // seconds
const VALID_MOBILE = /^[6-9]\d{9}$/;

/* ---------------------------------------------------------------------------
 * Copy for each audience. Everything here repeats what the rest of the site
 * already promises (Home "Why Homigo", Partner join page) — no new claims.
 * ------------------------------------------------------------------------- */
const CUSTOMER_POINTS = [
  [BadgeCheck, "Verified professionals", "Every partner passes business KYC; every pro is ID-verified."],
  [IndianRupee, "Upfront, fair pricing", "See the full price before you book. Extra work needs your OK."],
  [KeyRound, "OTP-secured visits", "Jobs start and finish only with your OTP."],
  [Wallet, "Pay your way", "Pay after the service in cash or UPI, or pay online."],
];

const PARTNER_POINTS = [
  [Bell, "Jobs come to you", "Nearby bookings are sent straight to your phone."],
  [Users, "Run your whole team", "Add coworkers, assign jobs and track every visit."],
  [Wallet, "Clear earnings", "Every booking shows price, commission and your net."],
];

const PARTNER_STEPS = [
  [Smartphone, "Verify your mobile", "Takes under a minute"],
  [FileText, "Business details & KYC", "PAN, Aadhaar, business proof"],
  [Rocket, "Get verified & go live", "Usually 1–3 working days"],
];

function maskPhone(p) {
  return p.length === 10 ? `${p.slice(0, 5)} ${p.slice(5)}` : p;
}

/* ---------------- Left brand panel (desktop) ---------------- */
function BrandPanel({ audience }) {
  const cats = useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/categories/").then((r) => r.data),
    enabled: audience === "customer",
    staleTime: 600000,
  });

  return (
    <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 p-10 text-white lg:flex lg:flex-col">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(245,158,11,0.18),transparent_55%)]" />
      <div className="relative flex flex-1 flex-col">
        {audience === "partner" ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-500">For service businesses</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight">Grow your service business with Homigo.</h2>
            <ul className="mt-8 space-y-5">
              {PARTNER_POINTS.map(([Icon, title, text]) => (
                <li key={title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10"><Icon className="h-5 w-5 text-accent-500" /></span>
                  <div><p className="font-semibold">{title}</p><p className="text-sm text-brand-100">{text}</p></div>
                </li>
              ))}
            </ul>
            <div className="min-h-8 flex-1" aria-hidden="true" />
            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur">
              <p className="text-sm font-semibold">How you go live</p>
              <ol className="mt-4 space-y-3">
                {PARTNER_STEPS.map(([Icon, title, text], i) => (
                  <li key={title} className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-brand-700">{i + 1}</span>
                    <div className="min-w-0"><p className="text-sm font-medium">{title}</p><p className="text-xs text-brand-100">{text}</p></div>
                    <Icon className="ml-auto h-4 w-4 shrink-0 text-brand-100" />
                  </li>
                ))}
              </ol>
              <Link to="/partner/join#calculator" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-500 hover:underline">
                Estimate your earnings <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </>
        ) : audience === "staff" ? (
          <>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-500">Homigo team</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight">Admin & staff sign in.</h2>
            <p className="mt-4 max-w-sm text-brand-100">This page is only for the Homigo team. Customers and partners sign in with a mobile OTP.</p>
            <div className="min-h-8 flex-1" aria-hidden="true" />
            <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-5 text-sm text-brand-100">
              <Lock className="h-5 w-5 shrink-0 text-accent-500" /> Opens the admin and staff panels only.
            </div>
          </>
        ) : (
          <>
            <p className="text-xs font-semibold uppercase tracking-widest text-accent-500">Trusted home services</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight">Book verified pros from the nearest partner in your area.</h2>

            {!!cats.data?.length && (
              <div className="mt-6 flex flex-wrap gap-2">
                {cats.data.slice(0, 6).map((c) => {
                  const Icon = iconFor(c.icon);
                  return (
                    <span key={c.id ?? c.name} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-sm">
                      <Icon className="h-4 w-4 text-accent-500" /> {c.name}
                    </span>
                  );
                })}
              </div>
            )}

            <ul className="mt-8 grid grid-cols-2 gap-5">
              {CUSTOMER_POINTS.map(([Icon, title, text]) => (
                <li key={title}>
                  <Icon className="h-5 w-5 text-emerald-300" />
                  <p className="mt-2 font-semibold">{title}</p>
                  <p className="text-sm text-brand-100">{text}</p>
                </li>
              ))}
            </ul>

            <div className="min-h-8 flex-1" aria-hidden="true" />
            {/* A small picture of what the customer gets after booking */}
            <div className="max-w-xs rounded-2xl bg-white p-4 text-slate-900 shadow-2xl">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Pro has arrived</p>
                <span className="text-[11px] text-slate-400">Sample</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">Share this OTP only when the pro is at your door</p>
              <div className="mt-3 flex gap-2">
                {["4", "8", "2", "1"].map((n, i) => (
                  <span key={i} className="flex h-10 flex-1 items-center justify-center rounded-lg bg-brand-50 text-lg font-bold text-brand-700">{n}</span>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

/* ---------------- Compact trust strip under the form (mobile) ---------------- */
function MobileStrip({ audience }) {
  if (audience === "staff") return null;
  if (audience === "partner") {
    return (
      <ol className="mt-6 space-y-3 lg:hidden">
        {PARTNER_STEPS.map(([Icon, title, text], i) => (
          <li key={title} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 ring-1 ring-slate-200">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">{i + 1}</span>
            <div className="min-w-0"><p className="text-sm font-medium">{title}</p><p className="text-xs text-slate-500">{text}</p></div>
            <Icon className="ml-auto h-4 w-4 shrink-0 text-slate-400" />
          </li>
        ))}
      </ol>
    );
  }
  return (
    <ul className="mt-6 grid grid-cols-3 gap-2 text-center lg:hidden">
      {CUSTOMER_POINTS.slice(0, 3).map(([Icon, title]) => (
        <li key={title} className="rounded-xl bg-white px-2 py-3 ring-1 ring-slate-200">
          <Icon className="mx-auto h-5 w-5 text-brand-600" />
          <p className="mt-1.5 text-[11px] font-medium leading-tight text-slate-600">{title}</p>
        </li>
      ))}
    </ul>
  );
}

/* ---------------- Mobile number input with +91 ---------------- */
function MobileInput({ value, onChange, autoFocus, hint = "We'll send a one-time password (OTP) by SMS." }) {
  const invalid = value.length === 10 && !VALID_MOBILE.test(value);
  return (
    <div>
      <label htmlFor="mobile" className="label">Mobile number</label>
      <div className={`flex rounded-lg ring-offset-0 focus-within:ring-2 ${invalid ? "focus-within:ring-red-100" : "focus-within:ring-brand-100"}`}>
        <span className="flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-600">+91</span>
        <input
          id="mobile"
          className={`input rounded-l-none text-base tracking-wide focus:ring-0 ${invalid ? "border-red-400 focus:border-red-400" : ""}`}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          placeholder="10-digit mobile number"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
          autoFocus={autoFocus}
          required
        />
      </div>
      <p className={`mt-1 text-xs ${invalid ? "text-red-600" : "text-slate-400"}`}>
        {invalid ? "Indian mobile numbers start with 6, 7, 8 or 9." : value.length > 0 && value.length < 10 ? `${10 - value.length} more digit${10 - value.length === 1 ? "" : "s"}` 
: hint}
      </p>
    </div>
  );
}

function Consent() {
  return (
    <p className="text-center text-xs leading-relaxed text-slate-400">
      By continuing, you agree to Homigo's <Link to="/terms" target="_blank" className="font-medium text-slate-500 underline hover:text-slate-700">Terms &amp; Conditions</Link> and{" "}
      <Link to="/privacy" target="_blank" className="font-medium text-slate-500 underline hover:text-slate-700">Privacy Policy</Link>.
    </p>
  );
}

/**
 * Login / sign-up.
 *   /login              customer (mobile OTP)
 *   /login?as=partner   service partner (mobile OTP)
 *   /staff/login        Homigo admin & staff (mobile + password)
 */
export default function Login({ staff = false }) {
  const [params] = useSearchParams();
  const audience = staff || params.get("as") === "staff" ? "staff" : params.get("as") === "partner" ? "partner" : "customer";
  const next = params.get("next");
  usePageMeta(audience === "staff" ? "Staff login" : audience === "partner" ? "Partner login" : "Log in or sign up");
  const { user, login } = useAuth();
  const nav = useNavigate();

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [isRegistered, setIsRegistered] = useState(true);
  const [referral, setReferral] = useState(params.get("ref") || "");
  const [whatsapp, setWhatsapp] = useState(false);
  const [google, setGoogle] = useState(null); // {token, profile} after "Continue with Google", until the mobile is verified // DPDP: consent must be an active choice, never pre-ticked
  const [busy, setBusy] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const otpRef = useRef(null);

  // Resend countdown
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // Android Chrome: read the OTP from the SMS automatically (Web OTP API). Silently does nothing elsewhere.
  useEffect(() => {
    if (step !== 2 || !("OTPCredential" in window)) return;
    const ac = new AbortController();
    navigator.credentials
      .get({ otp: { transport: ["sms"] }, signal: ac.signal })
      .then((cred) => cred?.code && setOtp(cred.code.replace(/\D/g, "").slice(0, 6)))
      .catch(() => {});
    return () => ac.abort();
  }, [step]);

  if (user) return <Navigate to={next || homePathFor(user)} replace />;

  const phoneOk = VALID_MOBILE.test(phone);
  const bookingNext = next?.startsWith("/services");

  const done = (data) => {
    login(data.token, data.user);
    toast.success(`Welcome${data.user.first_name ? ", " + data.user.first_name : ""}!`);
    nav(next || (data.user.user_type === "partner" && data.is_new_user ? "/partner/onboarding" : homePathFor(data.user)), { replace: true });
  };

  const requestOtp = async () => {
    setBusy(true);
    try {
      const { data } = await api.post("/auth/otp/send/", { phone });
      setIsRegistered(data.is_registered);
      setStep(2);
      setOtp("");
      setResendIn(RESEND_AFTER);
      if (data.debug_otp) toast(`Dev mode OTP: ${data.debug_otp}`, { duration: 8000 });
      else toast.success(`OTP sent to +91 ${maskPhone(phone)}`);
      setTimeout(() => otpRef.current?.focus(), 50);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const googleLogin = async (credential) => {
    setBusy(true);
    try {
      const { data } = await api.post("/auth/google/", { credential, user_type: audience === "partner" ? "partner" : "customer" });
      if (data.token) return done(data);
      setGoogle({ token: data.google_token, profile: data.profile });
      if (data.profile?.name) setName((n) => n || data.profile.name);
      toast.success("Google account connected. Now verify your mobile number.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const sendOtp = (e) => {
    e.preventDefault();
    if (phoneOk) requestOtp();
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const [first_name, ...rest] = name.trim().split(/\s+/);
      const { data } = await api.post("/auth/otp/verify/", {
        phone, otp, user_type: audience === "partner" ? "partner" : "customer", first_name: first_name || "", last_name: rest.join(" "),
        ...(isRegistered ? {} : { referral_code: referral.trim(), whatsapp_opt_in: whatsapp }),
        ...(google ? { google_token: google.token } : {}),
      });
      done(data);
    } catch (err) {
      toast.error(errorMessage(err));
      setOtp("");
      otpRef.current?.focus();
    } finally {
      setBusy(false);
    }
  };

  const pwLogin = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post("/auth/password-login/", { phone, password });
      done(data);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const heading =
    audience === "staff" ? "Staff login"
      : audience === "partner" ? (step === 2 ? "Verify your number" : "Join or log in as a partner")
        : step === 2 ? "Verify your number"
          : bookingNext ? "Log in to finish your booking" : "Log in or sign up";

  const subtitle =
    audience === "staff" ? "Use the mobile number and password given by your Homigo admin."
      : step === 2 ? null
        : audience === "partner" ? "One mobile number for login and sign-up. No password needed."
          : bookingNext ? "Verify your mobile and we'll take you right back to your booking."
            : "Book verified home services in a few taps. No password needed.";

  return (
    <div className="bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:py-12 lg:min-h-[calc(100vh-8rem)] lg:grid-cols-2 lg:items-stretch lg:gap-12">
        <BrandPanel audience={audience} />

        <section className="flex flex-col justify-center">
          <div className="mx-auto w-full max-w-md">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              {audience === "partner" && step === 1 && (
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-accent-500/10 px-2.5 py-1 text-xs font-semibold text-accent-600">
                  <Building2 className="h-3.5 w-3.5" /> Partner
                </span>
              )}
              <h1 className="text-2xl font-bold text-slate-900">{heading}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}

              <div className="mt-6">
                {audience === "staff" ? (
                  <form onSubmit={pwLogin} className="space-y-4">
                    <MobileInput value={phone} onChange={setPhone} autoFocus hint="The number registered for your staff account." />
                    <div>
                      <label htmlFor="password" className="label">Password</label>
                      <div className="relative">
                        <input
                          id="password"
                          className="input pr-10"
                          type={showPw ? "text" : "password"}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                        <button type="button" onClick={() => setShowPw((s) => !s)} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-400 hover:text-slate-600" aria-label={showPw ? "Hide password" : "Show password"}>
                          {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-slate-400">Forgot password? Ask your Homigo admin to reset it.</p>
                    </div>
                    <button className="btn-primary w-full py-3 text-base" disabled={busy || !phoneOk || !password}>
                      {busy ? "Signing in..." : "Login"}
                    </button>
                  </form>
                ) : step === 1 ? (
                  <form onSubmit={sendOtp} className="space-y-4">
                    {google && (
                      <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
                        {google.profile?.picture && <img src={google.profile.picture} alt="" referrerPolicy="no-referrer" className="h-9 w-9 rounded-full" />}
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{google.profile?.name || "Google account"} {google.profile?.email && <span className="font-normal text-emerald-700">· {google.profile.email}</span>}</p>
                          <p className="text-xs text-emerald-700">One last step: verify your mobile number. Next time, Google logs you in directly.</p>
                        </div>
                        <button type="button" className="ml-auto text-xs font-medium text-emerald-800 underline" onClick={() => setGoogle(null)}>Remove</button>
                      </div>
                    )}
                    <MobileInput value={phone} onChange={setPhone} autoFocus />
                    <button className="btn-primary w-full py-3 text-base" disabled={busy || !phoneOk}>
                      {busy ? "Sending OTP..." : <>Get OTP <ArrowRight className="h-4 w-4" /></>}
                    </button>
                    {!google && <GoogleButton onCredential={googleLogin} />}
                    <Consent />
                  </form>
                ) : (
                  <form onSubmit={verify} className="space-y-4">
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
                      <span className="text-slate-600">Sent to <b className="text-slate-900">+91 {maskPhone(phone)}</b></span>
                      <button type="button" className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline" onClick={() => { setStep(1); setOtp(""); }}>
                        <ArrowLeft className="h-3.5 w-3.5" /> Edit
                      </button>
                    </div>

                    {!isRegistered && (
                      <div>
                        <label htmlFor="name" className="label">{audience === "partner" ? "Your full name (owner)" : "Your full name"}</label>
                        <input id="name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
                        <p className="mt-1 text-xs text-slate-400">Looks like you're new here — welcome to Homigo!</p>
                      </div>
                    )}

                    {!isRegistered && audience === "customer" && (
                      <div>
                        <label htmlFor="ref" className="label">Referral code <span className="font-normal text-slate-400">(optional)</span></label>
                        <input id="ref" className="input uppercase tracking-wider" maxLength={12} value={referral} onChange={(e) => setReferral(e.target.value.replace(/\s/g, ""))} placeholder="From a friend" />
                      </div>
                    )}

                    <div>
                      <label htmlFor="otp" className="label">Enter OTP</label>
                      <input
                        id="otp"
                        ref={otpRef}
                        className="input py-3 text-center text-xl font-semibold tracking-[0.6em]"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="••••••"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        autoFocus={isRegistered}
                        required
                      />
                      <div className="mt-2 flex justify-end text-xs">
                        {resendIn > 0 ? (
                          <span className="text-slate-400">Resend OTP in 0:{String(resendIn).padStart(2, "0")}</span>
                        ) : (
                          <button type="button" className="font-medium text-brand-600 hover:underline disabled:opacity-50" disabled={busy} onClick={requestOtp}>
                            Resend OTP
                          </button>
                        )}
                      </div>
                    </div>

                    {!isRegistered && (
                      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
                        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600" checked={whatsapp} onChange={(e) => setWhatsapp(e.target.checked)} />
                        <span>Send me booking updates on WhatsApp <span className="block text-xs text-slate-400">You can turn this off any time in My account.</span></span>
                      </label>
                    )}

                    <button className="btn-primary w-full py-3 text-base" disabled={busy || otp.length < 4 || (!isRegistered && !name.trim())}>
                      {busy ? "Verifying..." : <>Verify & continue <CheckCircle2 className="h-4 w-4" /></>}
                    </button>
                  </form>
                )}
              </div>
            </div>

            <p className="mt-5 text-center text-sm text-slate-500">
              {audience === "partner" ? (
                <>Want to book a service? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in as customer</Link></>
              ) : audience === "staff" ? (
                <>Customer or partner? <Link to="/login" className="font-semibold text-brand-600 hover:underline">Log in with OTP</Link></>
              ) : (
                <>Run a service business? <Link to="/login?as=partner" className="font-semibold text-brand-600 hover:underline">Join as partner</Link></>
              )}
            </p>

            <MobileStrip audience={audience} />
          </div>
        </section>
      </div>
    </div>
  );
}
