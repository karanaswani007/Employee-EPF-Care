export const INDEPENDENCE =
  "Employee EPF Care is an independent consultancy. It is not a government department and is not an official partner of EPFO, ESIC, the Income Tax Department, or any employer.";

export const STATUS_LABEL: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  in_progress: "In progress",
  converted: "Converted",
  closed: "Closed",
  spam: "Spam",
};

export function lines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export type Step = { title: string; body: string };

export const defaultProcess: Step[] = [
  {
    title: "Explore our services",
    body: "Read what the consultancy covers and who each service is meant for.",
  },
  {
    title: "Submit an enquiry",
    body: "Share your question. Do not send passwords, OTPs, or identity numbers.",
  },
  {
    title: "Get expert advice",
    body: "A consultant reviews the enquiry and contacts you on the channel you chose.",
  },
  {
    title: "Receive guidance",
    body: "You get a clear explanation of options and what information may be needed next.",
  },
];

export function parseProcess(json: string): Step[] {
  try {
    const value = JSON.parse(json) as unknown;
    if (!Array.isArray(value)) return defaultProcess;
    const steps = value
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const row = item as { title?: unknown; body?: unknown };
        const title = typeof row.title === "string" ? row.title.trim() : "";
        const body = typeof row.body === "string" ? row.body.trim() : "";
        if (!title) return null;
        return { title, body };
      })
      .filter((step): step is Step => step !== null);
    return steps.length ? steps : defaultProcess;
  } catch {
    return defaultProcess;
  }
}

export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function normalizeMobile(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

const SENSITIVE =
  /\b\d{4}\s?\d{4}\s?\d{4}\b|\b[A-Z]{5}\d{4}[A-Z]\b|password|one[- ]time|otp|uan password|net ?banking|cvv/i;

export function containsSensitive(value: string): boolean {
  return SENSITIVE.test(value);
}

export function makeReference(now = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  let tail = "";
  for (const byte of bytes) tail += alphabet[byte % alphabet.length];
  return `EPF-${y}${m}${d}-${tail}`;
}

export function safeHttp(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.toString();
  } catch {
    return "";
  }
  return "";
}

export function safeImageUrl(url: string): string {
  if (/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(url)) return url;
  return safeHttp(url);
}

export function whatsappHref(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return "";
  const text = encodeURIComponent(
    message.trim() || "Hello, I would like to enquire about your consultancy services.",
  );
  return `https://wa.me/${digits}?text=${text}`;
}

export function telHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, "");
  if (cleaned.replace(/\D/g, "").length < 8) return "";
  return `tel:${cleaned}`;
}

export function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function isUniqueError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /unique|duplicate key/i.test(message);
}
