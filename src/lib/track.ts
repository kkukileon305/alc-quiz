import { browser } from '$app/env';

declare global {
	interface Window {
		dataLayer?: unknown[];
		gtag?: (...args: unknown[]) => void;
	}
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'] as const;
export type Utm = Partial<Record<(typeof UTM_KEYS)[number], string>>;

/** GA4 이벤트 보내기(Google 태그의 gtag). 이벤트 이름과 매개변수가 GA4에 그대로 들어가요. */
export function track(event: string, params: Record<string, unknown> = {}): void {
	if (!browser) return;
	window.dataLayer = window.dataLayer || [];
	if (typeof window.gtag !== 'function') {
		window.gtag = function () {
			// eslint-disable-next-line prefer-rest-params
			window.dataLayer!.push(arguments);
		};
	}
	window.gtag('event', event, params);
}

/** 처음 들어온 URL의 UTM을 세션 동안 기억해요(테스트 중 페이지가 바뀌어도 유지). */
export function getUtm(): Utm {
	if (!browser) return {};
	try {
		const saved = sessionStorage.getItem('zq_utm');
		if (saved) return JSON.parse(saved) as Utm;
		const p = new URLSearchParams(location.search);
		const utm: Utm = {};
		for (const k of UTM_KEYS) {
			const v = p.get(k);
			if (v) utm[k] = v.slice(0, 100);
		}
		if (!utm.utm_source && document.referrer) {
			try {
				utm.utm_source = new URL(document.referrer).hostname;
				utm.utm_medium = 'referral';
			} catch {
				/* ignore */
			}
		}
		sessionStorage.setItem('zq_utm', JSON.stringify(utm));
		return utm;
	} catch {
		return {};
	}
}

/** 익명 응답 ID(중복 집계 방지용). 개인을 식별하지 않아요. */
export function sessionId(): string {
	if (!browser) return '';
	try {
		let id = sessionStorage.getItem('zq_sid');
		if (!id) {
			id = crypto.randomUUID();
			sessionStorage.setItem('zq_sid', id);
		}
		return id;
	} catch {
		return '';
	}
}

/** 응답 한 줄을 서버(/api/response)로 보내요. 서버가 DB에 저장해요. */
export function sendResponse(payload: Record<string, unknown>): void {
	if (!browser) return;
	const body = JSON.stringify(payload);
	try {
		if (navigator.sendBeacon) {
			navigator.sendBeacon('/api/response', new Blob([body], { type: 'application/json' }));
			return;
		}
	} catch {
		/* fall through */
	}
	fetch('/api/response', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true }).catch(() => {});
}
