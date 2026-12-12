import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { api, errorMessage } from "../api/client";
import { money } from "../lib/format";
import { Modal } from "./ui";

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

/** Starts a payment. Two ways to pay:
 *  - "Pay online": Razorpay checkout (mock gateway shows a test-mode confirm).
 *  - "Scan UPI QR": a single-use UPI QR for the exact amount; the screen waits until the payment is confirmed. */
export default function PayModal({ open, onClose, purpose, refId, amount, onPaid, extra, title }) {
  const [busy, setBusy] = useState(false);
  const [order, setOrder] = useState(null);
  const [qr, setQr] = useState(null); // { img, upi, gateway }
  const done = useRef(false);

  const finish = (msg) => {
    if (done.current) return;
    done.current = true;
    toast.success(msg);
    onPaid?.();
    onClose();
  };

  // One payment record per popup, reused by both ways to pay.
  const getOrder = async () => {
    if (order) return order;
    const ref = {
      booking: { booking_id: refId }, cancel_fee: { booking_id: refId },
      subscription: { subscription_id: refId }, tip: { tip_id: refId },
    }[purpose];
    const body = { purpose, ...(ref || { amount }), ...(extra || {}) };
    const { data } = await api.post("/payments/initiate/", body);
    setOrder(data);
    return data;
  };

  const payOnline = async () => {
    setBusy(true);
    try {
      const o = await getOrder();
      if (o.gateway === "mock") {
        await api.post("/payments/verify/", { payment_id: o.payment_id });
        return finish("Payment successful (test mode)");
      }
      if (!(await loadRazorpay())) throw new Error("Could not load Razorpay checkout");
      const rzp = new window.Razorpay({
        key: o.key_id, amount: Math.round(o.amount * 100), currency: "INR", name: "Homigo", order_id: o.order_id,
        handler: async (resp) => {
          try {
            await api.post("/payments/verify/", { payment_id: o.payment_id, ...resp });
            finish("Payment successful");
          } catch (e) {
            toast.error(errorMessage(e));
          }
        },
      });
      rzp.open();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const showQr = async () => {
    setBusy(true);
    try {
      const o = await getOrder();
      const { data } = await api.post(`/payments/${o.payment_id}/qr/`);
      const img = data.image_url || (await QRCode.toDataURL(data.upi_string, { width: 260, margin: 1 }));
      setQr({ img, upi: data.upi_string, gateway: o.gateway });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  // While the QR is on screen, check every 3 s whether the payment came in.
  useEffect(() => {
    if (!qr || !order) return undefined;
    const t = setInterval(async () => {
      try {
        const { data } = await api.get(`/payments/${order.payment_id}/`);
        if (data.status === "success") finish("Payment received");
      } catch {
        /* keep waiting */
      }
    }, 3000);
    return () => clearInterval(t);
  }, [qr, order]); // eslint-disable-line react-hooks/exhaustive-deps

  const testConfirm = async () => {
    try {
      await api.post("/payments/verify/", { payment_id: order.payment_id });
      finish("Payment successful (test mode)");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title || "Complete payment"}>
      <p className="text-sm text-slate-500">Amount payable</p>
      <p className="mb-4 text-3xl font-bold">{money(amount)}</p>
      {qr ? (
        <div className="space-y-3 text-center">
          <img src={qr.img} alt="UPI QR code" className="mx-auto h-60 w-60 rounded-lg border" />
          <p className="text-sm text-slate-600">Scan with any UPI app (GPay, PhonePe, Paytm, BHIM) and pay {money(amount)}.</p>
          <p className="animate-pulse text-xs text-slate-500">Waiting for payment…</p>
          {qr.upi && <a href={qr.upi} className="btn-secondary w-full sm:hidden">Open UPI app</a>}
          {qr.gateway === "mock" && (
            <button className="btn-secondary w-full" onClick={testConfirm}>Mark as paid (test mode)</button>
          )}
          <button className="text-sm text-brand-600" onClick={() => setQr(null)}>Pay another way</button>
        </div>
      ) : (
        <>
          <p className="mb-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            If the server runs with <code>PAYMENT_GATEWAY=mock</code>, no money is charged — the payment is marked successful for testing.
          </p>
          <button className="btn-primary w-full" onClick={payOnline} disabled={busy}>{busy ? "Processing..." : `Pay ${money(amount)} online`}</button>
          <button className="btn-secondary mt-2 w-full" onClick={showQr} disabled={busy}>Scan UPI QR</button>
        </>
      )}
    </Modal>
  );
}
