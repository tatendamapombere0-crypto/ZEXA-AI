import type { CountryConfig } from '../types';

export interface WorldCountryEntry {
  code: string;
  flag: string;
  name: string;
  region: string;
  curriculum?: string;
  hasCurriculumPack?: boolean;
}

const RAW_WORLD_COUNTRIES: WorldCountryEntry[] = [
  { code: 'AF', flag: '🇦🇫', name: 'Afghanistan', region: 'Asia' },
  { code: 'AL', flag: '🇦🇱', name: 'Albania', region: 'Europe' },
  { code: 'DZ', flag: '🇩🇿', name: 'Algeria', region: 'Africa' },
  { code: 'AD', flag: '🇦🇩', name: 'Andorra', region: 'Europe' },
  { code: 'AO', flag: '🇦🇴', name: 'Angola', region: 'Africa' },
  { code: 'AG', flag: '🇦🇬', name: 'Antigua and Barbuda', region: 'Americas' },
  { code: 'AR', flag: '🇦🇷', name: 'Argentina', region: 'Americas' },
  { code: 'AM', flag: '🇦🇲', name: 'Armenia', region: 'Asia' },
  { code: 'AU', flag: '🇦🇺', name: 'Australia', region: 'Oceania' },
  { code: 'AT', flag: '🇦🇹', name: 'Austria', region: 'Europe' },
  { code: 'AZ', flag: '🇦🇿', name: 'Azerbaijan', region: 'Asia' },
  { code: 'BS', flag: '🇧🇸', name: 'Bahamas', region: 'Americas' },
  { code: 'BH', flag: '🇧🇭', name: 'Bahrain', region: 'Asia' },
  { code: 'BD', flag: '🇧🇩', name: 'Bangladesh', region: 'Asia' },
  { code: 'BB', flag: '🇧🇧', name: 'Barbados', region: 'Americas' },
  { code: 'BY', flag: '🇧🇾', name: 'Belarus', region: 'Europe' },
  { code: 'BE', flag: '🇧🇪', name: 'Belgium', region: 'Europe' },
  { code: 'BZ', flag: '🇧🇿', name: 'Belize', region: 'Americas' },
  { code: 'BJ', flag: '🇧🇯', name: 'Benin', region: 'Africa' },
  { code: 'BT', flag: '🇧🇹', name: 'Bhutan', region: 'Asia' },
  { code: 'BO', flag: '🇧🇴', name: 'Bolivia', region: 'Americas' },
  { code: 'BA', flag: '🇧🇦', name: 'Bosnia and Herzegovina', region: 'Europe' },
  {
    code: 'BW',
    flag: '🇧🇼',
    name: 'Botswana',
    region: 'Africa',
    curriculum: 'BEC · PSLE, JCE & BGCSE',
    hasCurriculumPack: true
  },
  { code: 'BR', flag: '🇧🇷', name: 'Brazil', region: 'Americas' },
  { code: 'BN', flag: '🇧🇳', name: 'Brunei', region: 'Asia' },
  { code: 'BG', flag: '🇧🇬', name: 'Bulgaria', region: 'Europe' },
  { code: 'BF', flag: '🇧🇫', name: 'Burkina Faso', region: 'Africa' },
  { code: 'BI', flag: '🇧🇮', name: 'Burundi', region: 'Africa' },
  { code: 'CV', flag: '🇨🇻', name: 'Cabo Verde', region: 'Africa' },
  { code: 'KH', flag: '🇰🇭', name: 'Cambodia', region: 'Asia' },
  { code: 'CM', flag: '🇨🇲', name: 'Cameroon', region: 'Africa' },
  { code: 'CA', flag: '🇨🇦', name: 'Canada', region: 'Americas' },
  { code: 'CF', flag: '🇨🇫', name: 'Central African Republic', region: 'Africa' },
  { code: 'TD', flag: '🇹🇩', name: 'Chad', region: 'Africa' },
  { code: 'CL', flag: '🇨🇱', name: 'Chile', region: 'Americas' },
  { code: 'CN', flag: '🇨🇳', name: 'China', region: 'Asia' },
  { code: 'CO', flag: '🇨🇴', name: 'Colombia', region: 'Americas' },
  { code: 'KM', flag: '🇰🇲', name: 'Comoros', region: 'Africa' },
  { code: 'CG', flag: '🇨🇬', name: 'Congo (Republic of the)', region: 'Africa' },
  { code: 'CD', flag: '🇨🇩', name: 'Congo (DRC)', region: 'Africa' },
  { code: 'CR', flag: '🇨🇷', name: 'Costa Rica', region: 'Americas' },
  { code: 'CI', flag: '🇨🇮', name: "Cote d'Ivoire", region: 'Africa' },
  { code: 'HR', flag: '🇭🇷', name: 'Croatia', region: 'Europe' },
  { code: 'CU', flag: '🇨🇺', name: 'Cuba', region: 'Americas' },
  { code: 'CY', flag: '🇨🇾', name: 'Cyprus', region: 'Europe' },
  { code: 'CZ', flag: '🇨🇿', name: 'Czechia', region: 'Europe' },
  { code: 'DK', flag: '🇩🇰', name: 'Denmark', region: 'Europe' },
  { code: 'DJ', flag: '🇩🇯', name: 'Djibouti', region: 'Africa' },
  { code: 'DM', flag: '🇩🇲', name: 'Dominica', region: 'Americas' },
  { code: 'DO', flag: '🇩🇴', name: 'Dominican Republic', region: 'Americas' },
  { code: 'EC', flag: '🇪🇨', name: 'Ecuador', region: 'Americas' },
  { code: 'EG', flag: '🇪🇬', name: 'Egypt', region: 'Africa' },
  { code: 'SV', flag: '🇸🇻', name: 'El Salvador', region: 'Americas' },
  { code: 'GQ', flag: '🇬🇶', name: 'Equatorial Guinea', region: 'Africa' },
  { code: 'ER', flag: '🇪🇷', name: 'Eritrea', region: 'Africa' },
  { code: 'EE', flag: '🇪🇪', name: 'Estonia', region: 'Europe' },
  { code: 'SZ', flag: '🇸🇿', name: 'Eswatini', region: 'Africa' },
  { code: 'ET', flag: '🇪🇹', name: 'Ethiopia', region: 'Africa' },
  { code: 'FJ', flag: '🇫🇯', name: 'Fiji', region: 'Oceania' },
  { code: 'FI', flag: '🇫🇮', name: 'Finland', region: 'Europe' },
  { code: 'FR', flag: '🇫🇷', name: 'France', region: 'Europe' },
  { code: 'GA', flag: '🇬🇦', name: 'Gabon', region: 'Africa' },
  { code: 'GM', flag: '🇬🇲', name: 'Gambia', region: 'Africa' },
  { code: 'GE', flag: '🇬🇪', name: 'Georgia', region: 'Asia' },
  { code: 'DE', flag: '🇩🇪', name: 'Germany', region: 'Europe' },
  { code: 'GH', flag: '🇬🇭', name: 'Ghana', region: 'Africa' },
  { code: 'GR', flag: '🇬🇷', name: 'Greece', region: 'Europe' },
  { code: 'GD', flag: '🇬🇩', name: 'Grenada', region: 'Americas' },
  { code: 'GT', flag: '🇬🇹', name: 'Guatemala', region: 'Americas' },
  { code: 'GN', flag: '🇬🇳', name: 'Guinea', region: 'Africa' },
  { code: 'GW', flag: '🇬🇼', name: 'Guinea-Bissau', region: 'Africa' },
  { code: 'GY', flag: '🇬🇾', name: 'Guyana', region: 'Americas' },
  { code: 'HT', flag: '🇭🇹', name: 'Haiti', region: 'Americas' },
  { code: 'HN', flag: '🇭🇳', name: 'Honduras', region: 'Americas' },
  { code: 'HU', flag: '🇭🇺', name: 'Hungary', region: 'Europe' },
  { code: 'IS', flag: '🇮🇸', name: 'Iceland', region: 'Europe' },
  { code: 'IN', flag: '🇮🇳', name: 'India', region: 'Asia' },
  { code: 'ID', flag: '🇮🇩', name: 'Indonesia', region: 'Asia' },
  { code: 'IR', flag: '🇮🇷', name: 'Iran', region: 'Asia' },
  { code: 'IQ', flag: '🇮🇶', name: 'Iraq', region: 'Asia' },
  { code: 'IE', flag: '🇮🇪', name: 'Ireland', region: 'Europe' },
  { code: 'IL', flag: '🇮🇱', name: 'Israel', region: 'Asia' },
  { code: 'IT', flag: '🇮🇹', name: 'Italy', region: 'Europe' },
  { code: 'JM', flag: '🇯🇲', name: 'Jamaica', region: 'Americas' },
  { code: 'JP', flag: '🇯🇵', name: 'Japan', region: 'Asia' },
  { code: 'JO', flag: '🇯🇴', name: 'Jordan', region: 'Asia' },
  { code: 'KZ', flag: '🇰🇿', name: 'Kazakhstan', region: 'Asia' },
  { code: 'KE', flag: '🇰🇪', name: 'Kenya', region: 'Africa', curriculum: 'KNEC · KCSE & CBC', hasCurriculumPack: true },
  { code: 'KI', flag: '🇰🇮', name: 'Kiribati', region: 'Oceania' },
  { code: 'KP', flag: '🇰🇵', name: 'North Korea', region: 'Asia' },
  { code: 'KR', flag: '🇰🇷', name: 'South Korea', region: 'Asia' },
  { code: 'KW', flag: '🇰🇼', name: 'Kuwait', region: 'Asia' },
  { code: 'KG', flag: '🇰🇬', name: 'Kyrgyzstan', region: 'Asia' },
  { code: 'LA', flag: '🇱🇦', name: 'Laos', region: 'Asia' },
  { code: 'LV', flag: '🇱🇻', name: 'Latvia', region: 'Europe' },
  { code: 'LB', flag: '🇱🇧', name: 'Lebanon', region: 'Asia' },
  { code: 'LS', flag: '🇱🇸', name: 'Lesotho', region: 'Africa' },
  { code: 'LR', flag: '🇱🇷', name: 'Liberia', region: 'Africa' },
  { code: 'LY', flag: '🇱🇾', name: 'Libya', region: 'Africa' },
  { code: 'LI', flag: '🇱🇮', name: 'Liechtenstein', region: 'Europe' },
  { code: 'LT', flag: '🇱🇹', name: 'Lithuania', region: 'Europe' },
  { code: 'LU', flag: '🇱🇺', name: 'Luxembourg', region: 'Europe' },
  { code: 'MG', flag: '🇲🇬', name: 'Madagascar', region: 'Africa' },
  { code: 'MW', flag: '🇲🇼', name: 'Malawi', region: 'Africa', curriculum: 'MSCE Curriculum' },
  { code: 'MY', flag: '🇲🇾', name: 'Malaysia', region: 'Asia' },
  { code: 'MV', flag: '🇲🇻', name: 'Maldives', region: 'Asia' },
  { code: 'ML', flag: '🇲🇱', name: 'Mali', region: 'Africa' },
  { code: 'MT', flag: '🇲🇹', name: 'Malta', region: 'Europe' },
  { code: 'MH', flag: '🇲🇭', name: 'Marshall Islands', region: 'Oceania' },
  { code: 'MR', flag: '🇲🇷', name: 'Mauritania', region: 'Africa' },
  { code: 'MU', flag: '🇲🇺', name: 'Mauritius', region: 'Africa' },
  { code: 'MX', flag: '🇲🇽', name: 'Mexico', region: 'Americas' },
  { code: 'FM', flag: '🇫🇲', name: 'Micronesia', region: 'Oceania' },
  { code: 'MD', flag: '🇲🇩', name: 'Moldova', region: 'Europe' },
  { code: 'MC', flag: '🇲🇨', name: 'Monaco', region: 'Europe' },
  { code: 'MN', flag: '🇲🇳', name: 'Mongolia', region: 'Asia' },
  { code: 'ME', flag: '🇲🇪', name: 'Montenegro', region: 'Europe' },
  { code: 'MA', flag: '🇲🇦', name: 'Morocco', region: 'Africa' },
  { code: 'MZ', flag: '🇲🇿', name: 'Mozambique', region: 'Africa' },
  { code: 'MM', flag: '🇲🇲', name: 'Myanmar', region: 'Asia' },
  { code: 'NA', flag: '🇳🇦', name: 'Namibia', region: 'Africa', curriculum: 'NSSCO Curriculum' },
  { code: 'NR', flag: '🇳🇷', name: 'Nauru', region: 'Oceania' },
  { code: 'NP', flag: '🇳🇵', name: 'Nepal', region: 'Asia' },
  { code: 'NL', flag: '🇳🇱', name: 'Netherlands', region: 'Europe' },
  { code: 'NZ', flag: '🇳🇿', name: 'New Zealand', region: 'Oceania' },
  { code: 'NI', flag: '🇳🇮', name: 'Nicaragua', region: 'Americas' },
  { code: 'NE', flag: '🇳🇪', name: 'Niger', region: 'Africa' },
  { code: 'NG', flag: '🇳🇬', name: 'Nigeria', region: 'Africa', curriculum: 'WAEC · NECO · JAMB', hasCurriculumPack: true },
  { code: 'MK', flag: '🇲🇰', name: 'North Macedonia', region: 'Europe' },
  { code: 'NO', flag: '🇳🇴', name: 'Norway', region: 'Europe' },
  { code: 'OM', flag: '🇴🇲', name: 'Oman', region: 'Asia' },
  { code: 'PK', flag: '🇵🇰', name: 'Pakistan', region: 'Asia' },
  { code: 'PW', flag: '🇵🇼', name: 'Palau', region: 'Oceania' },
  { code: 'PS', flag: '🇵🇸', name: 'Palestine', region: 'Asia' },
  { code: 'PA', flag: '🇵🇦', name: 'Panama', region: 'Americas' },
  { code: 'PG', flag: '🇵🇬', name: 'Papua New Guinea', region: 'Oceania' },
  { code: 'PY', flag: '🇵🇾', name: 'Paraguay', region: 'Americas' },
  { code: 'PE', flag: '🇵🇪', name: 'Peru', region: 'Americas' },
  { code: 'PH', flag: '🇵🇭', name: 'Philippines', region: 'Asia' },
  { code: 'PL', flag: '🇵🇱', name: 'Poland', region: 'Europe' },
  { code: 'PT', flag: '🇵🇹', name: 'Portugal', region: 'Europe' },
  { code: 'QA', flag: '🇶🇦', name: 'Qatar', region: 'Asia' },
  { code: 'RO', flag: '🇷🇴', name: 'Romania', region: 'Europe' },
  { code: 'RU', flag: '🇷🇺', name: 'Russia', region: 'Europe' },
  { code: 'RW', flag: '🇷🇼', name: 'Rwanda', region: 'Africa' },
  { code: 'KN', flag: '🇰🇳', name: 'Saint Kitts and Nevis', region: 'Americas' },
  { code: 'LC', flag: '🇱🇨', name: 'Saint Lucia', region: 'Americas' },
  { code: 'VC', flag: '🇻🇨', name: 'Saint Vincent and the Grenadines', region: 'Americas' },
  { code: 'WS', flag: '🇼🇸', name: 'Samoa', region: 'Oceania' },
  { code: 'SM', flag: '🇸🇲', name: 'San Marino', region: 'Europe' },
  { code: 'ST', flag: '🇸🇹', name: 'Sao Tome and Principe', region: 'Africa' },
  { code: 'SA', flag: '🇸🇦', name: 'Saudi Arabia', region: 'Asia' },
  { code: 'SN', flag: '🇸🇳', name: 'Senegal', region: 'Africa' },
  { code: 'RS', flag: '🇷🇸', name: 'Serbia', region: 'Europe' },
  { code: 'SC', flag: '🇸🇨', name: 'Seychelles', region: 'Africa' },
  { code: 'SL', flag: '🇸🇱', name: 'Sierra Leone', region: 'Africa' },
  { code: 'SG', flag: '🇸🇬', name: 'Singapore', region: 'Asia' },
  { code: 'SK', flag: '🇸🇰', name: 'Slovakia', region: 'Europe' },
  { code: 'SI', flag: '🇸🇮', name: 'Slovenia', region: 'Europe' },
  { code: 'SB', flag: '🇸🇧', name: 'Solomon Islands', region: 'Oceania' },
  { code: 'SO', flag: '🇸🇴', name: 'Somalia', region: 'Africa' },
  {
    code: 'ZA',
    flag: '🇿🇦',
    name: 'South Africa',
    region: 'Africa',
    curriculum: 'CAPS · GET, FET & NSC Matric',
    hasCurriculumPack: true
  },
  { code: 'SS', flag: '🇸🇸', name: 'South Sudan', region: 'Africa' },
  { code: 'ES', flag: '🇪🇸', name: 'Spain', region: 'Europe' },
  { code: 'LK', flag: '🇱🇰', name: 'Sri Lanka', region: 'Asia' },
  { code: 'SD', flag: '🇸🇩', name: 'Sudan', region: 'Africa' },
  { code: 'SR', flag: '🇸🇷', name: 'Suriname', region: 'Americas' },
  { code: 'SE', flag: '🇸🇪', name: 'Sweden', region: 'Europe' },
  { code: 'CH', flag: '🇨🇭', name: 'Switzerland', region: 'Europe' },
  { code: 'SY', flag: '🇸🇾', name: 'Syria', region: 'Asia' },
  { code: 'TW', flag: '🇹🇼', name: 'Taiwan', region: 'Asia' },
  { code: 'TJ', flag: '🇹🇯', name: 'Tajikistan', region: 'Asia' },
  { code: 'TZ', flag: '🇹🇿', name: 'Tanzania', region: 'Africa' },
  { code: 'TH', flag: '🇹🇭', name: 'Thailand', region: 'Asia' },
  { code: 'TL', flag: '🇹🇱', name: 'Timor-Leste', region: 'Asia' },
  { code: 'TG', flag: '🇹🇬', name: 'Togo', region: 'Africa' },
  { code: 'TO', flag: '🇹🇴', name: 'Tonga', region: 'Oceania' },
  { code: 'TT', flag: '🇹🇹', name: 'Trinidad and Tobago', region: 'Americas' },
  { code: 'TN', flag: '🇹🇳', name: 'Tunisia', region: 'Africa' },
  { code: 'TR', flag: '🇹🇷', name: 'Turkey', region: 'Asia' },
  { code: 'TM', flag: '🇹🇲', name: 'Turkmenistan', region: 'Asia' },
  { code: 'TV', flag: '🇹🇻', name: 'Tuvalu', region: 'Oceania' },
  { code: 'UG', flag: '🇺🇬', name: 'Uganda', region: 'Africa' },
  { code: 'UA', flag: '🇺🇦', name: 'Ukraine', region: 'Europe' },
  { code: 'AE', flag: '🇦🇪', name: 'United Arab Emirates', region: 'Asia' },
  { code: 'GB', flag: '🇬🇧', name: 'United Kingdom', region: 'Europe', curriculum: 'UK GCSE & A-Level Curriculum' },
  { code: 'US', flag: '🇺🇸', name: 'United States', region: 'Americas', curriculum: 'US K-12 & AP Curriculum' },
  { code: 'UY', flag: '🇺🇾', name: 'Uruguay', region: 'Americas' },
  { code: 'UZ', flag: '🇺🇿', name: 'Uzbekistan', region: 'Asia' },
  { code: 'VU', flag: '🇻🇺', name: 'Vanuatu', region: 'Oceania' },
  { code: 'VA', flag: '🇻🇦', name: 'Vatican City', region: 'Europe' },
  { code: 'VE', flag: '🇻🇪', name: 'Venezuela', region: 'Americas' },
  { code: 'VN', flag: '🇻🇳', name: 'Vietnam', region: 'Asia' },
  { code: 'YE', flag: '🇾🇪', name: 'Yemen', region: 'Asia' },
  { code: 'ZM', flag: '🇿🇲', name: 'Zambia', region: 'Africa', curriculum: 'ECZ · Grade 7, 9 & 12', hasCurriculumPack: true },
  {
    code: 'ZW',
    flag: '🇿🇼',
    name: 'Zimbabwe',
    region: 'Africa',
    curriculum: 'ZIMSEC & Heritage-Based Curriculum',
    hasCurriculumPack: true
  }
];

export const WORLD_COUNTRIES: CountryConfig[] = RAW_WORLD_COUNTRIES.map((c) => {
  const isLoaded = Boolean(c.hasCurriculumPack);
  const curriculum = c.curriculum || `${c.name} National Curriculum`;
  const isZim = c.code === 'ZW';
  const isBw = c.code === 'BW';
  const isZa = c.code === 'ZA';
  const isNg = c.code === 'NG';
  const isKe = c.code === 'KE';
  const isZm = c.code === 'ZM';
  const badge = isLoaded
    ? isZim
      ? 'ZIMSEC · HBC'
      : isBw
      ? 'BEC · BGCSE'
      : isZa
      ? 'CAPS · NSC'
      : isNg
      ? 'WAEC · JAMB'
      : isKe
      ? 'KCSE · CBC'
      : isZm
      ? 'ECZ'
      : curriculum
    : c.region;
  const description = isLoaded
    ? isZim
      ? 'Full Zimbabwe national data, ZIMSEC Grade 7, O-Level & A-Level syllabi, 6-Stage HBC SBP Builder, ChiShona/IsiNdebele, and Heritage Studies.'
      : isBw
      ? 'Full Botswana national data, BEC PSLE, JCE & BGCSE syllabi, Setswana, Development Studies, Moral Education & History.'
      : isZa
      ? 'Full South Africa national data, DBE CAPS GET (Gr 1–9), FET & NSC Matric (Gr 10–12), 12 Official Languages, History, Physical Sciences, Life Sciences & Accounting.'
      : isNg
      ? 'Full Nigeria offline pack: UBE Basic, JSS BECE & SSS WAEC/NECO/JAMB syllabi, Sciences, Mathematics, Civic Education, Economics & mock exams.'
      : isKe
      ? 'Full Kenya offline pack: CBC Junior/Senior School & KNEC KCSE syllabi, Kiswahili, Sciences, Mathematics, Business & mock papers.'
      : isZm
      ? 'Full Zambia offline pack: ECZ Grade 7, Grade 9 & Grade 12 School Certificate syllabi, Civic Education, Sciences, Geography & practice exams.'
      : `${c.name} full local curriculum pack.`
    : `${c.name} (${c.region})`;
  return {
    id: c.name,
    code: c.code,
    flag: c.flag,
    name: c.name,
    region: c.region,
    curriculum,
    curriculumLabel: curriculum,
    hasCurriculumPack: isLoaded,
    badge,
    description
  };
});

export function findCountryConfig(countryName?: string): CountryConfig {
  const clean = (countryName || '').trim();
  const match = WORLD_COUNTRIES.find(
    (c) => c.name.toLowerCase() === clean.toLowerCase() || c.code.toLowerCase() === clean.toLowerCase()
  );
  if (match) return match;
  const fallbackName = clean || 'Selected Country';
  return {
    id: fallbackName,
    code: 'GLB',
    flag: '🌍',
    name: fallbackName,
    region: 'Global',
    curriculum: `${fallbackName} National Curriculum`,
    curriculumLabel: `${fallbackName} National Curriculum`,
    hasCurriculumPack: false,
    badge: 'Global',
    description: fallbackName
  };
}

export function hasCountryCurriculumPack(countryName?: string): boolean {
  return Boolean(findCountryConfig(countryName).hasCurriculumPack);
}
