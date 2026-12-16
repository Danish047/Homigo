import { Bell, Home, LogOut, MapPin, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { SocialRail, SocialRow } from "../marketing/Social";
import toast from "react-hot-toast";
import Avatar from "../Avatar";
import { homePathFor, useAuth } from "../../context/AuthContext";
import { CITIES, useLocation2 } from "../../context/LocationContext";
import { Modal } from "../ui";
import useNotificationPopup from "../../hooks/useNotificationPopup";

export function Logo({ dark }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600">
        <Home className="h-5 w-5 text-white" />
      </span>
      <span className={`text-lg font-bold ${dark ? "text-white" : "text-slate-900"}`}>
        Homi<span className="text-brand-600">go</span>
      </span>
    </Link>
  );
}

export function LocationPicker() {
  const { location, setLocation, detect } = useLocation2();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm hover:bg-slate-50">
        <MapPin className="h-4 w-4 text-brand-600" />
        <span className="max-w-[140px] truncate">{location.name}</span>
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Select your location">
        <button
          className="btn-primary mb-4 w-full"
          onClick={() =>
            detect()
              .then(() => setOpen(false))
              .catch((e) => toast.error(e.message))
          }
        >
          <MapPin className="h-4 w-4" /> Use my current location
        </button>
        <div className="grid grid-cols-2 gap-2">
          {CITIES.map((c) => (
            <button
              key={c.name}
              onClick={() => {
                setLocation(c);
                setOpen(false);
              }}
              className={`rounded-lg border px-3 py-2 text-sm ${location.name === c.name ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:bg-slate-50"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}

function UnreadBell() {
  const count = useNotificationPopup(true);
  const data = { count };
  return (
    <Link to="/notifications" className="relative rounded-lg p-2 hover:bg-slate-100" aria-label="Notifications">
      <Bell className="h-5 w-5" />
      {data?.count > 0 && <span className="absolute right-1 top-1 h-4 min-w-4 rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{data.count}</span>}
    </Link>
  );
}

export default function PublicLayout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const onLoginPage = /^\/(staff\/)?login\/?$/.test(pathname);
  const links = [
    { to: "/services", label: "Services" },
    { to: "/how-it-works", label: "How it works" },
    { to: "/offers", label: "Offers" },
    ...(user?.user_type === "customer" ? [{ to: "/bookings", label: "My Bookings" }] : []),
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <Logo />
          <div className="hidden sm:block">
            <LocationPicker />
          </div>
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "text-brand-700" : "text-slate-600 hover:text-slate-900"}`}>
                {l.label}
              </NavLink>
            ))}
            {!user && (
              <Link to="/partner/join" className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900">
                Become a Partner
              </Link>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-0">
            {user ? (
              <>
                <UnreadBell />
                {user.user_type !== "customer" ? (
                  <Link to={homePathFor(user)} className="btn-primary btn-sm">Open panel</Link>
                ) : (
                  <Link to="/account" className="rounded-full p-1 hover:bg-slate-100" aria-label="Account">
                    <Avatar user={user} />
                  </Link>
                )}
                <button
                  onClick={async () => {
                    await logout();
                    nav("/");
                  }}
                  className="hidden rounded-lg p-2 hover:bg-slate-100 sm:block"
                  aria-label="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              !onLoginPage && <Link to="/login" className="btn-primary btn-sm">Login</Link>
            )}
            <button className="rounded-lg p-2 md:hidden" onClick={() => setMenu(!menu)} aria-label="Menu">
              {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="border-t px-4 py-3 md:hidden" onClick={() => setMenu(false)}>
            <div className="mb-3 sm:hidden" onClick={(e) => e.stopPropagation()}>
              <LocationPicker />
            </div>
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="block py-2 text-sm font-medium">{l.label}</Link>
            ))}
            {!user && <Link to="/partner/join" className="block py-2 text-sm font-medium">Become a Partner</Link>}
            {user && <button onClick={logout} className="block py-2 text-sm font-medium text-red-600">Logout</button>}
          </div>
        )}
      </header>
      <SocialRail />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="mt-16 bg-slate-900 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo dark />
            <p className="mt-3 text-sm text-slate-400">Verified professionals at your doorstep. Plumbers, electricians, cleaning, maids, security and more.</p>
            <SocialRow />
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">For customers</p>
            <Link to="/services" className="block py-1 hover:text-white">All services</Link>
            <Link to="/how-it-works" className="block py-1 hover:text-white">How it works</Link>
            <Link to="/offers" className="block py-1 hover:text-white">Offers</Link>
            <Link to="/faq" className="block py-1 hover:text-white">FAQs</Link>
            <Link to="/contact" className="block py-1 hover:text-white">Contact us</Link>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">For partners</p>
            <Link to="/partner/join" className="block py-1 hover:text-white">Become a partner</Link>
            <Link to="/how-it-works?for=partner" className="block py-1 hover:text-white">How partnering works</Link>
            <Link to="/partner/join#calculator" className="block py-1 hover:text-white">Earnings calculator</Link>
            <Link to="/faq?for=partner" className="block py-1 hover:text-white">Partner FAQs</Link>
            <Link to="/how-it-works?for=pro" className="block py-1 hover:text-white">For professionals</Link>
          </div>
          <div className="text-sm">
            <p className="mb-2 font-semibold text-white">Company</p>
            <Link to="/about" className="block py-1 hover:text-white">About us</Link>
            <Link to="/terms" className="block py-1 hover:text-white">Terms & Conditions</Link>
            <Link to="/privacy" className="block py-1 hover:text-white">Privacy Policy</Link>
            <Link to="/refund-policy" className="block py-1 hover:text-white">Cancellation & Refund</Link>
            <Link to="/staff/login" className="block py-1 text-slate-500 hover:text-white">Staff login</Link>
          </div>
        </div>
        <p className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">© {new Date().getFullYear()} Homigo. All rights reserved.</p>
      </footer>
    </div>
  );
}
