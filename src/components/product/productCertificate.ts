export type ProductCertificate = {
  url: string;
  name: string;
};

/**
 * Preview-only placeholder (public/certificates/sample-quality-certificate.pdf),
 * shown while products have no certificate in the API. The dev team will
 * remove this fallback once real certificate data is live.
 */
export const SAMPLE_PRODUCT_CERTIFICATE = {
  url: "/certificates/sample-quality-certificate.pdf",
  name: "Sample Quality Certificate",
};

const URL_KEYS = ["url", "fileUrl", "file_url", "originalUrl", "location", "link", "path", "file", "src"];
const NAME_KEYS = ["name", "title", "label", "fileName", "file_name", "originalName"];

const ACRONYMS = new Set(["fssai", "iso", "haccp", "nabl", "gmp", "fda", "usda", "npop", "coa", "bis", "agmark"]);

function isHttpUrl(value: string): boolean {
  // Root-relative files served from /public (e.g. the sample certificate).
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function nameFromUrl(url: string): string {
  try {
    const file = decodeURIComponent(new URL(url, "https://local.invalid").pathname.split("/").pop() || "");
    // Uploaded files are usually "<uuid>-<original-name>.pdf"; keep the readable part.
    const readable = file
      .replace(/\.[a-z0-9]+$/i, "")
      .replace(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}[-_]?/i, "")
      .replace(/[-_]+/g, " ")
      .trim();
    if (readable.length < 3 || /^[0-9a-f\s]+$/i.test(readable)) return "";
    return readable
      .split(" ")
      .map((word) =>
        ACRONYMS.has(word.toLowerCase())
          ? word.toUpperCase()
          : word.charAt(0).toUpperCase() + word.slice(1),
      )
      .join(" ");
  } catch {
    return "";
  }
}

function pickString(record: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = record[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

function collect(raw: unknown, out: ProductCertificate[]): void {
  if (!raw) return;

  if (typeof raw === "string") {
    const value = raw.trim();
    if (!value) return;
    // The API may send a JSON-encoded list/object in a text column.
    if (value.startsWith("[") || value.startsWith("{")) {
      try {
        collect(JSON.parse(value), out);
        return;
      } catch {
        /* fall through to plain URL handling */
      }
    }
    for (const part of value.split(/[\s,]+/)) {
      if (isHttpUrl(part)) out.push({ url: part, name: nameFromUrl(part) });
    }
    return;
  }

  if (Array.isArray(raw)) {
    raw.forEach((item) => collect(item, out));
    return;
  }

  if (typeof raw === "object") {
    const record = raw as Record<string, unknown>;
    const url = pickString(record, URL_KEYS);
    if (url && isHttpUrl(url)) {
      out.push({ url, name: pickString(record, NAME_KEYS) || nameFromUrl(url) });
    }
  }
}

/**
 * Normalises the product `certificate` field from the API (a URL, a list of
 * URLs, or `{ url, name }` objects) into a clean, de-duplicated list.
 */
export function normalizeProductCertificates(raw: unknown): ProductCertificate[] {
  const found: ProductCertificate[] = [];
  collect(raw, found);

  const seen = new Set<string>();
  return found
    .filter((certificate) => {
      if (seen.has(certificate.url)) return false;
      seen.add(certificate.url);
      return true;
    })
    .map((certificate, index, list) => ({
      url: certificate.url,
      name:
        certificate.name ||
        (list.length > 1 ? `Quality certificate ${index + 1}` : "Quality certificate"),
    }));
}
