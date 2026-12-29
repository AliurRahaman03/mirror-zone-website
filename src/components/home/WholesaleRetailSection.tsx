'use client';

import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { useLanguage } from '@/lib/i18n/LanguageContext';

export function WholesaleRetailSection() {
  const { t } = useLanguage();

  const audiences = [
    t.home.audienceIndividual,
    t.home.audienceResidential,
    t.home.audienceDesigners,
    t.home.audienceContractors,
    t.home.audienceWholesale,
    t.home.audienceCommercial,
  ];

  return (
    <section className="border-y border-mz-taupe bg-mz-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={t.home.wholesaleEyebrow}
              title={t.home.wholesaleHeading}
              description={t.home.wholesaleDescription}
            />
            <div className="mt-7">
              <ButtonLink href="/contact?enquiryType=Wholesale" variant="secondary" size="md">
                {t.home.wholesaleCta}
              </ButtonLink>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-7">
            {audiences.map((audience) => (
              <div
                key={audience}
                className="flex min-h-[88px] items-center rounded-sm border border-mz-taupe bg-mz-ivory p-5 text-start"
              >
                <span className="font-display text-lg font-medium leading-snug text-mz-navy">
                  {audience}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
