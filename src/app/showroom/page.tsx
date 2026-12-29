import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { ShowroomClient } from '@/components/showroom/ShowroomClient';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Visit Our Showroom — Shop FAD06, Dragon Mart 1 | Mirror Zone Dubai',
  description:
    'Visit Mirror Zone at Shop No. FAD06, Dragon Mart 1, Near FB Gate, Dubai, UAE. Call or WhatsApp +971 52 847 8251 to enquire about custom-made mirrors.',
  path: '/showroom',
  keywords: ['Mirror Shop Dragon Mart', 'Mirror Zone Dubai', 'Custom Mirrors Dubai'],
});

export default function ShowroomPage() {
  const hasShowroomImage = fs.existsSync(
    path.join(process.cwd(), 'public', 'images', 'showroom', 'showroom-interior.jpg'),
  );
  return <ShowroomClient hasShowroomImage={hasShowroomImage} />;
}
