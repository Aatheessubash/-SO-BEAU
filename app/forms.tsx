import { useRef, useEffect, useState, type FormEvent } from "react";
import type { Country } from "./catalog";
import { Check, ArrowRight } from "lucide-react";

// Replace with the contact API and server-created payment session at launch.
async function submitPreview(checkout: boolean, _fields: FormData) {
  return checkout
    ? "Details validated. No order was placed or payment taken."
    : "Message validated. This is a preview and nothing was sent.";
}
export function Details({ checkout = false, country = "Australia" }: { checkout?: boolean; country?: Country }) {
  const [status, setStatus] = useState("");
  const [review, setReview] = useState<FormData | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const editing = useRef(false);
  useEffect(() => {
    if (review) form.current?.querySelector("h3")?.focus();
    else if (editing.current) form.current?.querySelector("input")?.focus();
  }, [review]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    for (const [field, value] of data) {
      if (!String(value).trim()) {
        const input = e.currentTarget.elements.namedItem(field);
        if (
          input instanceof HTMLInputElement ||
          input instanceof HTMLTextAreaElement
        ) {
          input.focus();
          input.setCustomValidity("Enter a value other than spaces.");
          input.reportValidity();
        }
        return setStatus("Please complete the highlighted field.");
      }
    }
    try {
      setStatus(await submitPreview(checkout, data));
      setReview(data);
    } catch {
      setStatus("Something went wrong. Please try again.");
    }
  }
  return (
    <form
      ref={form}
      className="entry"
      onSubmit={submit}
      onChange={(event) => {
        const input = event.target;
        if (
          input instanceof HTMLInputElement ||
          input instanceof HTMLTextAreaElement
        )
          input.setCustomValidity("");
        setStatus("");
      }}
    >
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
        {checkout && <label>Shipping country<input name="country" value={country} readOnly /></label>}
        <button className="cta">
          {checkout ? "Review order" : "Preview message"}
          <ArrowRight />
        </button>
      </fieldset>
      {review && (
        <div className="review">
          <h3 tabIndex={-1}>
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
              editing.current = true;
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
