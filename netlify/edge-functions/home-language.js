// Netlify supplies country information at the edge, before serving the homepage.
export default function homeLanguage(request, context) {
  const url = new URL(request.url);
  if (url.pathname !== '/' || !['GET', 'HEAD'].includes(request.method)) return;

  const preference = context.cookies.get('doa-ai-language');
  const country = context.geo?.country?.code;
  const indonesian = preference === 'id' ||
    (preference !== 'en' && ['ID', 'MY', 'BN'].includes(country));

  if (indonesian) return;
  url.pathname = '/en';
  return new Response(null, {
    status: 302,
    headers: { Location: url.href, 'Cache-Control': 'private, no-store' },
  });
}

export const config = { path: '/' };
