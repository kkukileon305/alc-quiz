import { QUIZ_ORIGIN } from '#lib/site.ts';

export const prerender = true;

/** 검색엔진에 알릴 페이지: 첫 화면. 개인정보처리방침은 noindex라 넣지 않아요. */
export function GET(): Response {
	const today = new Date().toISOString().slice(0, 10);
	const pages = [{ path: '/', priority: '1.0' }];
	const urls = pages
		.map((p) => `\t<url>\n\t\t<loc>${QUIZ_ORIGIN}${p.path}</loc>\n\t\t<lastmod>${today}</lastmod>\n\t\t<changefreq>monthly</changefreq>\n\t\t<priority>${p.priority}</priority>\n\t</url>`)
		.join('\n');
	const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
