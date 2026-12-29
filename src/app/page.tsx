import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { ContactCtaSection } from '@/components/home/ContactCtaSection';
import { CustomPromoSection } from '@/components/home/CustomPromoSection';
import { HeroSplit } from '@/components/home/HeroSplit';
import { InstallationSection } from '@/components/home/InstallationSection';
import { ShowroomPreview } from '@/components/home/ShowroomPreview';
import { SpacesSection } from '@/components/home/SpacesSection';
import { WholesaleRetailSection } from '@/components/home/WholesaleRetailSection';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Mirror Zone — Custom-Made Mirrors in Dubai | Dragon Mart 1',
  description:
    'Explore bespoke decorative, wavy, round, backlit LED, bathroom, salon, and commercial wall mirrors crafted to your dimensions at Mirror Zone, Dragon Mart 1, Dubai.',
  path: '/',
  keywords: [
    'Custom Mirrors Dubai',
    'Custom Made Mirrors UAE',
    'Decorative Mirrors Dubai',
    'Wall Mirrors Dubai',
    'Mirror Shop Dragon Mart',
  ],
});

function getExistingCategoryImages(): string[] {
  const candidates = [
    '/images/categories/cat-wavy.jpg',
    '/images/categories/cat-round.jpg',
    '/images/categories/cat-backlit.jpg',
    '/images/categories/cat-window.jpg',
    '/images/categories/cat-framed.jpg',
    '/images/categories/cat-frameless.jpg',
    '/images/categories/cat-decorative.jpg',
    '/images/categories/cat-bathroom.jpg',
  ];
  return candidates.filter((rel) =>
    fs.existsSync(path.join(process.cwd(), 'public', rel.slice(1))),
  );
}

export default function HomePage() {
  const availableImages = getExistingCategoryImages();
  const hasShowroomImage = fs.existsSync(
    path.join(process.cwd(), 'public', 'images', 'showroom', 'showroom-interior.jpg'),
  );

  return (
    <>
      <HeroSplit />
      <CategoryGrid availableImages={availableImages} />
      <CustomPromoSection />
      <SpacesSection />
      <WholesaleRetailSection />
      <InstallationSection />
      <ShowroomPreview hasShowroomImage={hasShowroomImage} />
      <ContactCtaSection />
    </>
  );
}
