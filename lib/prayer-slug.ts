export function englishPrayerSlug(title: string, id: string): string {
  const words = title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90).replace(/-$/, '');
  return `${words || 'prayer'}--${id}`;
}
