export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function text(value, label, { min = 1, max = 200 } = {}) {
  const clean = typeof value === "string" ? value.trim() : "";
  if (clean.length < min || clean.length > max)
    throw new HttpError(400, min ? `${label} must be ${min}-${max} characters` : `${label} is too long`);
  return clean;
}

export function email(value) {
  const clean = text(value, "Email", { max: 120 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw new HttpError(400, "Enter a valid email");
  return clean;
}

export function integer(value, label, min, max) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max)
    throw new HttpError(400, `${label} must be a whole number between ${min} and ${max}`);
  return n;
}
