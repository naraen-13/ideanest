export const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-700',
  submitted: 'bg-blue-100 text-blue-700',
  'under-review': 'bg-yellow-100 text-yellow-700',
  validated: 'bg-green-100 text-green-700',
  'in-progress': 'bg-purple-100 text-purple-700',
  launched: 'bg-emerald-100 text-emerald-700',
  archived: 'bg-red-100 text-red-700',
};

export const CATEGORY_LABELS = {
  fintech: 'FinTech',
  healthtech: 'HealthTech',
  edtech: 'EdTech',
  ecommerce: 'eCommerce',
  'ai-ml': 'AI / ML',
  saas: 'SaaS',
  social: 'Social',
  sustainability: 'Sustainability',
  logistics: 'Logistics',
  other: 'Other',
};

export const CATEGORIES = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));

export const STATUSES = [
  'draft', 'submitted', 'under-review', 'validated', 'in-progress', 'launched', 'archived',
];

export const MONETIZATION_MODELS = [
  'subscription', 'freemium', 'marketplace', 'advertising', 'licensing', 'saas', 'one-time', 'other',
];

export function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function timeAgo(dateStr) {
  if (!dateStr) return '';
  const seconds = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  const intervals = [
    { label: 'y', seconds: 31536000 },
    { label: 'mo', seconds: 2592000 },
    { label: 'd', seconds: 86400 },
    { label: 'h', seconds: 3600 },
    { label: 'm', seconds: 60 },
  ];
  for (const { label, seconds: s } of intervals) {
    const count = Math.floor(seconds / s);
    if (count >= 1) return `${count}${label} ago`;
  }
  return 'just now';
}

export function truncate(str, len = 120) {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '…' : str;
}
