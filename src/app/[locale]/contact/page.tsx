import type { Metadata } from "next";

import { getTranslations } from "next-intl/server";

import ContactSection from "@/components/Contact/ContactSection";
import { getContactSiteKey } from "@/lib/turnstile";
import { generateMetadata as generateSEOMetadata, type Locale, generateContactPageJsonLd } from "@/lib/metadata";

interface ContactPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ status?: string | string[] }>;
}

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'seo.contact' });
  
  return generateSEOMetadata({
    locale: locale as Locale,
    title: t('title'),
    description: t('description'),
    keywords: t('keywords'),
    path: '/contact',
    image: '/og',
    imageAlt: t('imageAlt'),
    type: 'website',
  });
}

export default async function ContactPage({ params, searchParams }: ContactPageProps) {
  const [{ locale }, { status }] = await Promise.all([params, searchParams]);
  const initialStatus = status === 'success' || status === 'error' ? status : null;
  const contactJsonLd = generateContactPageJsonLd(locale as Locale);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactJsonLd),
        }}
      />
      <div className="min-h-screen bg-background">
        <div className="pt-24 md:pt-28">
          <ContactSection initialStatus={initialStatus} siteKey={getContactSiteKey()} />
        </div>
      </div>
    </>
  );
}
