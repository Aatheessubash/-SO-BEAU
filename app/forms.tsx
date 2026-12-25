import { useState, type FormEvent } from "react";
import { Check, ArrowRight } from "lucide-react";

// Replace with the contact API and server-created payment session at launch.
async function submitPreview(checkout: boolean, _fields: FormData) {
  return checkout
    ? "Details validated. No order was placed or payment taken."
    : "Message validated. This is a preview and nothing was sent.";
}
export function Details({ checkout = false }: { checkout?: boolean }) {
  const [status, setStatus] = useState("");
  const [review, setReview] = useState<FormData | null>(null);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    if (Array.from(data.values()).some((v) => !String(v).trim()))
      return setStatus("Please complete every field.");
    try {
      setStatus(await submitPreview(checkout, data));
      setReview(data);
    } catch {
      setStatus("Something went wrong. Please try again.");
    }
  }
  return (
    <form className="entry" onSubmit={submit} onChange={() => setStatus("")}>
      <fieldset hidden={!!review}>
        <legend>{checkout ? "Shipping details" : "Your enquiry"}</legend>
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Phone
          <input
            type="tel"
            name="phone"
            autoComplete="tel"
            pattern="(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[0-9 +\-\(\)]+"
            title="Enter a phone number with 7 to 15 digits"
            required
          />
        </label>
        <label>
          {checkout ? "Shipping address" : "Message"}
          <textarea
            name={checkout ? "address" : "message"}
            autoComplete={checkout ? "street-address" : "off"}
            rows={3}
            required
          />
        </label>
        <button className="cta">
          {checkout ? "Review order" : "Preview message"}
          <ArrowRight />
        </button>
      </fieldset>
      {review && (
        <div className="review">
          <h3>
            <Check size={20} />
            {checkout ? "Review shipping details" : "Review your message"}
          </h3>
          {Array.from(review.entries()).map(([k, v]) => (
            <p key={k}>{String(v)}</p>
          ))}
          <button
            type="button"
            className="underline mt-2"
            onClick={() => {
              setReview(null);
              setStatus("");
            }}
          >
            Edit details
          </button>
        </div>
      )}
      <p role="status">
        {status ||
          (checkout
            ? "Demo checkout. No payment or order will be processed."
            : "Demo form. Messages stay on this device.")}
      </p>
    </form>
  );
}
