import { isDrinkId, isFoodKey } from '#lib/landing.ts';
import { ensureTable, sql } from '#lib/server/db.ts';
import type { RequestHandler } from './$types';

const clip = (v: unknown, n = 100) => (typeof v === 'string' && v ? v.slice(0, n) : null);

/**
 * 안주 선택 한 번을 검증해서 Neon(Postgres)의 responses 테이블에 저장해요.
 * 예전 퀴즈와 같은 테이블을 쓰고, 랜딩 기록은 moment='hoesik', taste=안주, result_type=추천 음료로 남겨요.
 * DB 주소는 서버 환경변수에만 있어서 브라우저에는 노출되지 않아요.
 */
export const POST: RequestHandler = async ({ request }) => {
	let data: Record<string, unknown>;
	try {
		data = await request.json();
	} catch {
		return new Response('bad json', { status: 400 });
	}

	if (!isDrinkId(data.type) || !isFoodKey(data.food)) return new Response('bad value', { status: 400 });
	const entry = data.entry === 'change' ? 'change' : 'first';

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
				(session_id, result_type, zero_only, moment, taste, reason,
				 utm_source, utm_medium, utm_campaign, utm_content, utm_term, duration_sec, device)
			VALUES
				(${clip(data.session_id, 40)}, ${data.type}, true, 'hoesik', ${data.food}, ${entry},
				 ${clip(utm.utm_source)}, ${clip(utm.utm_medium)}, ${clip(utm.utm_campaign)}, ${clip(utm.utm_content)}, ${clip(utm.utm_term)},
				 ${duration}, ${device})`;
	} catch (e) {
		console.error('저장 실패', e);
		return new Response('db error', { status: 500 });
	}
	return new Response(null, { status: 204 });
};
