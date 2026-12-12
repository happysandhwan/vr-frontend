import { BadgeCheck, ExternalLink, FileText } from "lucide-react";
import type { ProductCertificate } from "@/components/product/productCertificate";

/** Product quality / lab certificates (PDF), opened in a new tab. */
export function ProductCertificates({
  certificates,
}: {
  certificates: ProductCertificate[];
}) {
  if (!certificates.length) return null;

  return (
    <section className="vt-cert" aria-labelledby="vt-cert-title">
      <div className="vt-cert__head">
        <BadgeCheck size={18} aria-hidden="true" />
        <h3 className="vt-cert__title" id="vt-cert-title">
          {certificates.length > 1 ? "Quality certificates" : "Quality certificate"}
        </h3>
      </div>
      <p className="vt-cert__copy">
        Tested and certified. View the official document for this product.
      </p>

      <ul className="vt-cert__list">
        {certificates.map((certificate) => (
          <li key={certificate.url}>
            <a
              className="vt-cert__item"
              href={certificate.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="vt-cert__icon" aria-hidden="true">
                <FileText size={20} />
                <span>PDF</span>
              </span>
              <span className="vt-cert__meta">
                <span className="vt-cert__name">{certificate.name}</span>
                <span className="vt-cert__hint">Opens in a new tab</span>
              </span>
              <span className="vt-cert__action">
                View
                <ExternalLink size={14} aria-hidden="true" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
