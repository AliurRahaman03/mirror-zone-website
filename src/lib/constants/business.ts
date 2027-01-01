/**
 * Single source of truth for verified Mirror Emirates business details.
 * Source: docs/MASTER_PROMPT.md Section 2 & Section 17.
 * Do not add unverified hours, coordinates, ratings, reviews, or claims.
 */
export const BUSINESS_INFO = {
  name: 'Mirror Emirates',
  contactPerson: 'S.M MIKAT',
  phoneDisplay: '+971 52 847 8251',
  phoneHref: 'tel:+971528478251',
  whatsappNumber: '971528478251',
  whatsappBaseUrl: 'https://wa.me/971528478251',
  shopNumber: 'FAD06',
  locationLine1: 'Dragon Mart 1, Near FB Gate',
  locationLine2: 'Dubai, United Arab Emirates',
  fullAddress: 'Shop No. FAD06, Dragon Mart 1, Near FB Gate, Dubai, United Arab Emirates',
  directionsSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Dragon+Mart+1+FB+Gate+Dubai+UAE',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Dragon%20Mart%201%2C%20Dubai%2C%20United%20Arab%20Emirates&t=&z=16&ie=UTF8&iwloc=&output=embed',
} as const;
