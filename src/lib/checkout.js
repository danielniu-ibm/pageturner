const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns { field: message } for every invalid field; empty object means valid. */
export function validateCheckout(f) {
  const e = {};
  const text = (v) => (typeof v === "string" ? v.trim() : "");
  if (text(f.name).length < 2) e.name = "Enter your full name.";
  if (!EMAIL_RE.test(text(f.email))) e.email = "Enter a valid email address.";
  if (text(f.address).length < 5) e.address = "Enter your street address.";
  if (text(f.city).length < 2) e.city = "Enter your city.";
  if (!/^\d{5}(-\d{4})?$/.test(text(f.zip))) e.zip = "Enter a 5-digit ZIP code.";
  return e;
}
