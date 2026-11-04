// No framework middleware currently implements locale routing.
// Only document requests are redirected: RSC navigation must retain search state.
export default function homeLanguage(request, context) {
  const url = new URL(request.url);
  if (url.pathname !== '/' || !['GET', 'HEAD'].includes(request.method)) return;
  if (request.headers.has('rsc') || request.headers.has('next-router-prefetch') ||
      request.headers.get('purpose') === 'prefetch') return;

  const preference = context.cookies.get('doa-ai-locale');
  const country = context.geo?.country?.code?.toUpperCase();
  const locale = preference === 'id' || preference === 'en'
    ? preference : ['ID', 'MY', 'BN'].includes(country) ? 'id' : 'en';
  if (locale === 'id') return;

  url.pathname = '/en';
  return new Response(null, {
    status: 307,
    headers: { Location: url.href, 'Cache-Control': 'private, no-store' },
  });
}

export const config = { path: '/', onError: 'bypass' };
