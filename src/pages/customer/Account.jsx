import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Copy, Gift, MessageCircle, Receipt, Share2, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { api, errorMessage, listOf } from "../../api/client";
import AddressForm from "../../components/AddressForm";
import Avatar from "../../components/Avatar";
import { Badge, Empty, Field, Modal, PageHeader } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { usePageMeta } from "../../hooks/usePublic";
import { dateOnly, money } from "../../lib/format";

/** Profile photo: shows the saved photo (or initials) and lets the user upload a new one. */
function PhotoPicker({ user, setUser }) {
  const upload = useMutation({
    mutationFn: (file) => {
      const fd = new FormData();
      fd.append("avatar", file);
      return api.patch("/me/avatar/", fd).then(() => api.get("/me/")).then((r) => r.data);
    },
    onSuccess: (d) => { setUser(d); toast.success("Photo updated"); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const pick = (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Choose an image file");
    if (f.size > 5 * 1024 * 1024) return toast.error("Photo must be under 5 MB");
    upload.mutate(f);
  };
  return (
    <div className="flex items-center gap-4">
      <div className="relative">
        <Avatar user={user} size="lg" />
        <label className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-brand-600 text-white shadow ring-2 ring-white hover:bg-brand-700" title="Change photo">
          <Camera className="h-4 w-4" />
          <input type="file" accept="image/*" className="sr-only" onChange={pick} disabled={upload.isPending} />
        </label>
      </div>
      <div className="text-sm">
        <p className="font-semibold">{user.full_name || "Add your name"}</p>
        <p className="text-slate-500">{upload.isPending ? "Uploading…" : user.avatar ? "Tap the camera to change your photo" : "Add a photo so professionals recognise you"}</p>
        {user.google_linked && <p className="mt-1 text-xs text-emerald-700">Google account linked{user.email ? ` · ${user.email}` : ""}</p>}
      </div>
    </div>
  );
}

/** Invite friends: share the personal code / link. */
function ReferCard({ user }) {
  const link = `${window.location.origin}/login?ref=${user.referral_code}`;
  const text = `I book verified home services on Homigo. Sign up with my code ${user.referral_code}: ${link}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Invite link copied");
    } catch {
      toast.error("Could not copy. Long-press the code to copy it.");
    }
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Homigo", text, url: link });
      } catch {
        /* user closed the share sheet */
      }
    } else copy();
  };
  return (
    <div className="card bg-gradient-to-br from-brand-50 to-white">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600"><Gift className="h-5 w-5 text-white" /></span>
        <div>
          <h2 className="font-semibold">Invite friends</h2>
          <p className="text-sm text-slate-600">Share your code. Friends enter it when they sign up.</p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl border-2 border-dashed border-brand-300 bg-white px-4 py-3">
        <span className="font-mono text-xl font-bold tracking-widest text-brand-700">{user.referral_code}</span>
        <button className="btn-secondary btn-sm" onClick={copy}><Copy className="h-3.5 w-3.5" /> Copy link</button>
      </div>
      <div className="mt-3 flex gap-2">
        <a className="btn-success btn-sm flex-1" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4" /> WhatsApp</a>
        <button className="btn-secondary btn-sm flex-1" onClick={share}><Share2 className="h-4 w-4" /> Share</button>
      </div>
      {user.referrals_count > 0 && <p className="mt-3 text-sm text-slate-600"><b>{user.referrals_count}</b> {user.referrals_count === 1 ? "friend has" : "friends have"} joined with your code.</p>}
    </div>
  );
}

/** Online payments made on Homigo and any refunds on them. */
function PaymentsCard() {
  const { data, isLoading } = useQuery({ queryKey: ["my-payments"], queryFn: () => api.get("/payments/?page_size=50").then((r) => listOf(r.data)) });
  const rows = (data || []).filter((p) => p.status !== "created");
  return (
    <div className="card">
      <h2 className="mb-3 flex items-center gap-2 font-semibold"><Receipt className="h-4 w-4 text-brand-600" /> Payments & refunds</h2>
      {isLoading ? <p className="text-sm text-slate-500">Loading…</p> : !rows.length ? (
        <p className="text-sm text-slate-500">No online payments yet. Cash / UPI paid to the professional shows on each booking's invoice.</p>
      ) : (
        <div className="divide-y text-sm">
          {rows.map((p) => (
            <div key={p.id} className="py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{p.purpose_label}{p.booking_no && <> · {p.booking ? <Link className="text-brand-600 hover:underline" to={`/bookings/${p.booking}`}>{p.booking_no}</Link> : p.booking_no}</>}</p>
                  <p className="text-xs text-slate-500">{dateOnly(p.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{money(p.amount)}</p>
                  <Badge status={p.status === "success" ? "completed" : p.status}>{p.status}</Badge>
                </div>
              </div>
              {p.refunds?.map((r, i) => (
                <p key={i} className="mt-2 flex justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">
                  <span>Refund · {r.reason} · {dateOnly(r.created_at)}</span><b>{money(r.amount)}</b>
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** DPDP right to erasure: delete the account (open bookings and dues must be cleared first). */
function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { logout } = useAuth();
  const nav = useNavigate();
  const del = useMutation({
    mutationFn: () => api.post("/me/delete/", { confirm: text }),
    onSuccess: async () => {
      toast.success("Your account has been deleted");
      try { await logout(); } catch { /* token already removed */ }
      nav("/", { replace: true });
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  return (
    <div className="card border-red-100">
      <h2 className="font-semibold text-red-700">Delete account</h2>
      <p className="mt-1 text-sm text-slate-600">Removes your name, phone, email and saved addresses. Past bookings and invoices are kept without them, as tax law requires. This cannot be undone.</p>
      <button className="btn-secondary btn-sm mt-3 text-red-600" onClick={() => setOpen(true)}><Trash2 className="h-4 w-4" /> Delete my account</button>
      <Modal open={open} onClose={() => setOpen(false)} title="Delete your account?">
        <p className="text-sm text-slate-600">You'll be logged out and won't be able to see your bookings again. Finish or cancel open bookings first.</p>
        <Field label='Type DELETE to confirm'><input className="input mt-1" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" /></Field>
        <button className="btn-danger mt-4 w-full" disabled={text !== "DELETE" || del.isPending} onClick={() => del.mutate()}>{del.isPending ? "Deleting…" : "Delete permanently"}</button>
      </Modal>
    </div>
  );
}

export default function Account() {
  usePageMeta("My account");
  const { user, setUser } = useAuth();
  const qc = useQueryClient();
  const { register, handleSubmit } = useForm({ defaultValues: user });
  const [edit, setEdit] = useState(null);
  const addresses = useQuery({ queryKey: ["addresses"], queryFn: () => api.get("/addresses/").then((r) => r.data) });
  const save = useMutation({
    mutationFn: (v) => api.patch("/me/", { first_name: v.first_name, last_name: v.last_name, email: v.email || null, gender: v.gender, language: v.language }).then((r) => r.data),
    onSuccess: (d) => {
      setUser(d);
      toast.success("Profile updated");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const whatsapp = useMutation({
    mutationFn: (on) => api.patch("/me/", { whatsapp_opt_in: on }).then((r) => r.data),
    onSuccess: (d) => {
      setUser(d);
      toast.success(d.whatsapp_opt_in ? "WhatsApp updates turned on" : "WhatsApp updates turned off");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const del = useMutation({
    mutationFn: (id) => api.delete(`/addresses/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <PageHeader title="My account" subtitle={`+91 ${user.phone}`} actions={<Link to="/bookings" className="btn-secondary">My bookings</Link>} />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <form className="card space-y-3" onSubmit={handleSubmit((v) => save.mutate(v))}>
            <h2 className="font-semibold">Profile</h2>
            <PhotoPicker user={user} setUser={setUser} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name"><input className="input" {...register("first_name")} /></Field>
              <Field label="Last name"><input className="input" {...register("last_name")} /></Field>
            </div>
            <Field label="Email"><input className="input" type="email" {...register("email")} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Gender"><select className="input" {...register("gender")}><option value="">-</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></Field>
              <Field label="Language"><select className="input" {...register("language")}><option value="en">English</option><option value="hi">Hindi</option></select></Field>
            </div>
            <button className="btn-primary" disabled={save.isPending}>Save</button>
          </form>

          <div className="card">
            <h2 className="font-semibold">Notifications</h2>
            <label className="mt-3 flex cursor-pointer items-start justify-between gap-4">
              <span className="text-sm"><b>Booking updates on WhatsApp</b><span className="block text-slate-500">Allow Homigo to message you on WhatsApp about your bookings.</span></span>
              <input type="checkbox" className="mt-1 h-5 w-5 rounded border-slate-300 text-brand-600" checked={!!user.whatsapp_opt_in}
                disabled={whatsapp.isPending} onChange={(e) => whatsapp.mutate(e.target.checked)} />
            </label>
            {user.terms_accepted_at && <p className="mt-3 text-xs text-slate-400">You accepted the <Link className="underline" to="/terms">Terms</Link> and <Link className="underline" to="/privacy">Privacy Policy</Link> on {dateOnly(user.terms_accepted_at)}.</p>}
          </div>

          {user.referral_code && <ReferCard user={user} />}
        </div>

        <div className="space-y-6">
          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">Saved addresses</h2>
              <button className="btn-secondary btn-sm" onClick={() => setEdit({})}>+ Add</button>
            </div>
            {!addresses.data?.length ? <Empty title="No addresses yet" /> : (
              <div className="space-y-3">
                {addresses.data.map((a) => (
                  <div key={a.id} className="rounded-lg border p-3 text-sm">
                    <p className="font-semibold">{a.label} {a.is_default && <Badge status="active">Default</Badge>}</p>
                    <p className="text-slate-600">{[a.line1, a.line2, a.landmark].filter(Boolean).join(", ")} {a.city} - {a.pincode}</p>
                    <div className="mt-2 flex gap-3 text-xs">
                      <button className="text-brand-600" onClick={() => setEdit(a)}>Edit</button>
                      <button className="text-red-600" onClick={() => window.confirm("Delete address?") && del.mutate(a.id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <PaymentsCard />
          <DeleteAccount />
        </div>
      </div>
      {edit && <AddressForm open address={edit.id ? edit : null} onClose={() => setEdit(null)} />}
    </div>
  );
}
