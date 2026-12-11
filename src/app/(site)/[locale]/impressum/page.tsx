import type { Metadata } from "next";
import { getPayload } from "@/lib/payload/get-payload";
import { isLocale, defaultLocale } from "@/lib/i18n/config";
import { localeAlternates } from "@/lib/seo/alternates";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

// ISR: rebuilt hourly; the impressum global revalidate hook busts on save.
export const revalidate = 86400;

// Legal pages need distinct metadata and a self-referencing canonical.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale = isLocale(locale) ? locale : defaultLocale;
  return {
    title: safeLocale === "de" ? "Impressum" : "Legal Notice",
    description:
      safeLocale === "de"
        ? "Impressum und Anbieterinformationen von Belin Akguel."
        : "Legal notice and provider information for Belin Akguel.",
    alternates: localeAlternates("/impressum", safeLocale),
  };
}

export default async function ImpressumPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const payload = await getPayload();
  const data = await payload.findGlobal({ slug: "impressum", locale });
  const isDe = locale === "de";

  const labels = isDe
    ? {
        heading: "Impressum",
        empty: "Inhalte werden im Admin unter Globals → Impressum gepflegt.",
        provider: "Anbieter",
        address: "Anschrift",
        contact: "Kontakt",
        vatId: "USt-IdNr.",
        responsible: "Verantwortlich i.S.d. § 18 Abs. 2 MStV",
        notes: "Hinweise",
      }
    : {
        heading: "Legal Notice",
        empty: "Legal notice details are managed in the Admin under Globals → Impressum.",
        provider: "Provider",
        address: "Address",
        contact: "Contact",
        vatId: "VAT ID",
        responsible: "Responsible for content (§ 18 (2) MStV)",
        notes: "Notes",
      };

  if (!data.legalName) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="font-display text-5xl tracking-tight">{labels.heading}</h1>
        <p className="text-ink-muted mt-8 text-sm">{labels.empty}</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-5xl tracking-tight">{labels.heading}</h1>
      <dl className="mt-10 space-y-6 text-sm leading-relaxed">
        <div>
          <dt className="text-ink-muted">{labels.provider}</dt>
          <dd>{data.legalName}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">{labels.address}</dt>
          <dd>
            {data.addressLine1}
            {data.addressLine2 ? (
              <>
                <br />
                {data.addressLine2}
              </>
            ) : null}
            <br />
            {data.postalCode} {data.city}
            <br />
            {data.country}
          </dd>
        </div>
        <div>
          <dt className="text-ink-muted">{labels.contact}</dt>
          <dd>
            <a href={`mailto:${data.email}`} className="hover:text-accent transition-colors">
              {data.email}
            </a>
            {data.phone ? (
              <>
                <br />
                {data.phone}
              </>
            ) : null}
          </dd>
        </div>
        {data.ustIdNr ? (
          <div>
            <dt className="text-ink-muted">{labels.vatId}</dt>
            <dd>{data.ustIdNr}</dd>
          </div>
        ) : null}
        {data.responsibleForContent ? (
          <div>
            <dt className="text-ink-muted">{labels.responsible}</dt>
            <dd>{data.responsibleForContent}</dd>
          </div>
        ) : null}
        {data.additionalNotes ? (
          <div>
            <dt className="text-ink-muted">{labels.notes}</dt>
            <dd className="whitespace-pre-wrap">{data.additionalNotes}</dd>
          </div>
        ) : null}
      </dl>
    </main>
  );
}
