import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { api } from "../api/client";

const SCRIPT = "https://accounts.google.com/gsi/client";
let loader;
function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!loader) {
    loader = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SCRIPT;
      s.async = true;
      s.onload = resolve;
      s.onerror = () => { loader = null; reject(new Error("Google script failed")); };
      document.head.appendChild(s);
    });
  }
  return loader;
}

/** "Continue with Google" (Google Identity Services). Renders nothing until the API has a Google client ID. */
export default function GoogleButton({ onCredential, text = "continue_with" }) {
  const ref = useRef(null);
  const cb = useRef(onCredential);
  cb.current = onCredential;
  const [failed, setFailed] = useState(false);
  const { data } = useQuery({
    queryKey: ["google-config"],
    queryFn: () => api.get("/auth/google/config/").then((r) => r.data),
    staleTime: Infinity,
    retry: false,
  });
  const clientId = data?.client_id;

  useEffect(() => {
    if (!clientId || !ref.current) return;
    let cancelled = false;
    loadGis()
      .then(() => {
        if (cancelled || !ref.current) return;
        window.google.accounts.id.initialize({ client_id: clientId, callback: (r) => cb.current(r.credential), ux_mode: "popup" });
        window.google.accounts.id.renderButton(ref.current, {
          theme: "outline", size: "large", shape: "rectangular", text, logo_alignment: "center",
          width: Math.min(ref.current.offsetWidth || 360, 400),
        });
      })
      .catch(() => setFailed(true));
    return () => { cancelled = true; };
  }, [clientId, text]);

  if (!clientId || failed) return null;
  return (
    <div>
      <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" />or<span className="h-px flex-1 bg-slate-200" /></div>
      <div ref={ref} className="flex min-h-[44px] w-full justify-center" />
    </div>
  );
}
