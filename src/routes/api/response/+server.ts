import { allowed, isTypeKey } from '#lib/quiz.ts';
import { ensureTable, sql } from '#lib/server/db.ts';
import type { RequestHandler } from './$types';

const clip = (v: unknown, n = 100) => (typeof v === 'string' && v ? v.slice(0, n) : null);

/**
 * 테스트 응답 한 줄을 검증해서 Neon(Postgres)의 responses 테이블에 저장해요.
 * DB 주소는 서버 환경변수에만 있어서 브라우저에는 노출되지 않아요.
 */
export const POST: RequestHandler = async ({ request }) => {
	let data: Record<string, unknown>;
	try {
		data = await request.json();
	} catch {
		return new Response('bad json', { status: 400 });
	}

	// 허용된 값만 통과(엉뚱한 값이나 긴 문자열이 쌓이지 않게)
	const raw = (data.answers ?? {}) as Record<string, unknown>;
	const a: Record<string, string | null> = {};
	for (const key of Object.keys(allowed)) {
		const v = raw[key];
		a[key] = typeof v === 'string' && allowed[key].includes(v) ? v : null;
	}
	const type = clip(data.type, 20) ?? '';
	if (!isTypeKey(type)) return new Response('bad type', { status: 400 });

	const utm = (data.utm ?? {}) as Record<string, unknown>;
	const duration = typeof data.duration_sec === 'number' && data.duration_sec >= 0 ? Math.min(Math.round(data.duration_sec), 86400) : null;
	const device = /Mobi/i.test(request.headers.get('user-agent') ?? '') ? 'mobile' : 'desktop';

	if (!sql) {
		console.warn('DATABASE_URL 이 없어서 저장을 건너뛰었어요');
		return new Response(null, { status: 204 });
	}
	try {
		await ensureTable();
		await sql`
			INSERT INTO responses
				(session_id, result_type, zero_only, moment, taste, reason, channel, aware, age,
				 utm_source, utm_medium, utm_campaign, utm_content, utm_term, duration_sec, device)
			VALUES
				(${clip(data.session_id, 40)}, ${type}, ${data.zero_only === true},
				 ${a.moment}, ${a.taste}, ${a.reason}, ${a.channel}, ${a.aware}, ${a.age},
				 ${clip(utm.utm_source)}, ${clip(utm.utm_medium)}, ${clip(utm.utm_campaign)}, ${clip(utm.utm_content)}, ${clip(utm.utm_term)},
				 ${duration}, ${device})`;
	} catch (e) {
		console.error('응답 저장 실패', e);
		return new Response('db error', { status: 500 });
	}
	return new Response(null, { status: 204 });
};
