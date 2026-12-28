import { SHEET_WEBHOOK_URL, SHEET_SECRET } from '$app/env/private';
import { allowed, isTypeKey } from '#lib/quiz.ts';
import type { RequestHandler } from './$types';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const clip = (v: unknown, n = 100) => (typeof v === 'string' ? v.slice(0, n) : '');

/**
 * 테스트 응답 한 줄을 받아서 구글 시트(Apps Script 웹앱)로 전달해요.
 * 시트 주소는 Vercel 환경변수 SHEET_WEBHOOK_URL 에만 있고 브라우저에는 노출되지 않아요.
 */
export const POST: RequestHandler = async ({ request }) => {
	let data: Record<string, unknown>;
	try {
		data = await request.json();
	} catch {
		return new Response('bad json', { status: 400 });
	}

	// 허용된 값만 통과(엉뚱한 값이나 긴 문자열이 시트에 쌓이지 않게)
	const answers: Record<string, string> = {};
	const raw = (data.answers ?? {}) as Record<string, unknown>;
	for (const key of Object.keys(allowed)) {
		const values = allowed[key];
		const v = raw[key];
		answers[key] = typeof v === 'string' && values.includes(v) ? v : '';
	}
	const type = clip(data.type, 20);
	if (!isTypeKey(type)) return new Response('bad type', { status: 400 });

	const utm = (data.utm ?? {}) as Record<string, unknown>;
	const row = {
		submitted_at: new Date().toISOString(),
		session_id: clip(data.session_id, 40),
		result_type: type,
		zero_only: data.zero_only === true,
		...answers,
		...Object.fromEntries(UTM_KEYS.map((k) => [k, clip(utm[k])])),
		duration_sec: typeof data.duration_sec === 'number' ? Math.round(data.duration_sec) : '',
		device: /Mobi/i.test(request.headers.get('user-agent') ?? '') ? 'mobile' : 'desktop'
	};

	const url = SHEET_WEBHOOK_URL;
	if (!url) {
		console.warn('SHEET_WEBHOOK_URL 이 없어서 시트 기록을 건너뛰었어요', row);
		return new Response(null, { status: 204 });
	}
	try {
		await fetch(url, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ secret: SHEET_SECRET ?? '', row })
		});
	} catch (e) {
		console.error('시트 기록 실패', e);
	}
	return new Response(null, { status: 204 });
};
