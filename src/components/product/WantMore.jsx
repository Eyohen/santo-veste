import { useState } from 'react';
import toast from 'react-hot-toast';
import { submitCustomRequest } from '../../api/shop';

/** "Want more?" under the stock count: a tiny form that lands in the admin's Custom Requests and emails the store at once. */
export default function WantMore({ productLabel }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      await submitCustomRequest({
        name: d.name, email: d.email, phone: d.phone, quantity: Number(d.quantity),
        product: productLabel.slice(0, 120), message: 'Asked for more than what is in stock ("Want more?").',
      });
      setSent(true);
      toast.success('Thanks! We have your request and will be in touch.');
    } catch (err) {
      toast.error(err.message || 'Could not send. Please try again.');
    } finally { setBusy(false); }
  };

  if (sent) return <p className="mt-2 text-right text-sm text-muted">Request sent. We'll contact you shortly.</p>;
  return (
    <div className="mb-3 text-right">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="text-sm font-semibold underline underline-offset-2">Want more?</button>
      {open && (
        <form onSubmit={submit} className="mt-3 space-y-3 border border-asphalt/15 p-4 text-left">
          <label className="block text-sm font-semibold">Tell us how many you want
            <input name="quantity" type="number" min="1" max="100000" required inputMode="numeric" className="field mt-1" />
          </label>
          <input name="name" required maxLength={120} placeholder="Your name" autoComplete="name" className="field" aria-label="Your name" />
          <input name="email" type="email" required placeholder="Email" autoComplete="email" className="field" aria-label="Email" />
          <input name="phone" type="tel" required placeholder="Phone number" autoComplete="tel" className="field" aria-label="Phone number" />
          <button type="submit" disabled={busy} className="btn-solid w-full">{busy ? 'Sending…' : 'Send'}</button>
        </form>
      )}
    </div>
  );
}
