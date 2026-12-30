import productsJson from './products.json';
import type { Answers, Product, Question, ResultType, TypeKey } from './types';

export const SITE = 'https://kkukileon305.mycafe24.com';

/** 이 테스트의 대표 주소 (canonical, sitemap에 쓰여요) */
export const QUIZ_ORIGIN = 'https://alc-quiz.vercel.app';

/** 하단과 개인정보처리방침에 표시하는 운영자 정보 */
export const OPERATOR = { name: '이다익', email: 'kkukileon305@gmail.com' } as const;
export const products = productsJson as Record<string, Product>;

/** 질문 = 설문 문항. key와 v 값이 GA4와 구글 시트에 그대로 저장돼요. */
export const questions: Question[] = [
	{
		key: 'moment',
		q: '무알콜이 제일 생각나는 순간은?',
		options: [
			{ v: 'gathering', label: '회식·모임 자리', score: { lager: 2 } },
			{ v: 'driving', label: '운전해야 할 때', score: { lager: 1, light: 1 }, zero: true },
			{ v: 'pregnancy', label: '임신·수유 중', score: { fruity: 1, wine: 1 }, zero: true },
			{ v: 'night', label: '혼자 쉬는 밤', score: { wine: 2 } },
			{ v: 'workout', label: '운동 후·관리 중', score: { light: 2 } }
		]
	},
	{
		key: 'taste',
		q: '끌리는 맛은?',
		options: [
			{ v: 'lager', label: '시원하고 쌉쌀한 맥주 맛', score: { lager: 3 } },
			{ v: 'fruity', label: '상큼한 과일·레몬 향', score: { fruity: 3 } },
			{ v: 'wine', label: '와인처럼 깊고 향긋한 맛', score: { wine: 3 } },
			{ v: 'clean', label: '가볍고 깔끔한 탄산', score: { light: 3 } }
		]
	},
	{
		key: 'reason',
		q: '무알콜을 찾는 가장 큰 이유는?',
		options: [
			{ v: 'condition', label: '다음 날 컨디션', score: { lager: 1, fruity: 1 } },
			{ v: 'calorie', label: '칼로리·당 걱정', score: { light: 2 } },
			{ v: 'mood', label: '분위기는 즐기고 싶어서', score: { wine: 1, lager: 1 } },
			{ v: 'cannot', label: '지금은 마시면 안 돼서', zero: true }
		]
	},
	{
		key: 'channel',
		q: '주로 어디서 사요?',
		options: [
			{ v: 'cvs', label: '편의점', score: { lager: 1 } },
			{ v: 'mart', label: '대형마트' },
			{ v: 'online', label: '온라인 주문', score: { wine: 1 } },
			{ v: 'bar', label: '식당·술집에서 주문', score: { lager: 1 } }
		]
	},
	{
		key: 'aware',
		q: '0.00과 0.0의 차이, 알고 있었나요?',
		options: [
			{ v: 'yes', label: '정확히 알아요' },
			{ v: 'roughly', label: '대충은 알아요' },
			{ v: 'no', label: '처음 들어요' }
		]
	},
	{
		key: 'age',
		q: '마지막으로, 연령대를 알려주세요',
		sub: '통계로만 쓰여요. 건너뛰어도 결과는 똑같아요.',
		optional: true,
		options: [
			{ v: '20s', label: '20대' },
			{ v: '30s', label: '30대' },
			{ v: '40s', label: '40대' },
			{ v: '50s', label: '50대 이상' }
		]
	}
];

export const types: Record<TypeKey, ResultType> = {
	lager: {
		key: 'lager',
		name: '시원한 라거 크루',
		emoji: '🍺',
		line: '첫 모금의 청량감이 전부인 당신',
		desc: '술자리 분위기는 그대로, 다음 날은 가볍게. 익숙한 라거 맛 무알콜이면 회식 자리에서도 티가 안 나요.',
		picks: ['hite-zero', 'terra-zero', 'cass-zero', 'heineken-00', 'tsingtao-na']
	},
	fruity: {
		key: 'fruity',
		name: '상큼 탐험가',
		emoji: '🍋',
		line: '쌉쌀함보다 향이 먼저 끌리는 당신',
		desc: '산뜻한 향이 좋다면 과일 향 제로 맥주부터 시작해 보세요. 디저트나 가벼운 안주와도 잘 어울려요.',
		picks: ['hite-pomelo', 'cass-lemon-zero', 'hoegaarden-zero', 'tsingtao-lemon']
	},
	wine: {
		key: 'wine',
		name: '와인 무드 메이커',
		emoji: '🍷',
		line: '한 잔에도 분위기를 챙기는 당신',
		desc: '잔을 기울이는 시간 자체를 즐기는 타입이에요. 알코올 없는 와인과 와인 대체 음료로 저녁을 근사하게 채워 보세요.',
		picks: ['lpb-syrah', 'lpb-blanc', 'non-series', 'natureo']
	},
	light: {
		key: 'light',
		name: '가벼운 리프레셔',
		emoji: '🫧',
		line: '부담 없이 깔끔한 게 최고인 당신',
		desc: '칼로리와 당이 신경 쓰인다면 0kcal·저칼로리 제로 맥주가 정답이에요. 운동 후 한 캔도 가볍게.',
		picks: ['cass-all-zero', 'terra-zero', 'kloud-clear-zero', 'hite-zero']
	}
};

export const TYPE_ORDER: TypeKey[] = ['lager', 'fruity', 'wine', 'light'];

export function isTypeKey(v: string): v is TypeKey {
	return (TYPE_ORDER as string[]).includes(v);
}

export function scoreAnswers(answers: Answers): { type: TypeKey; zeroOnly: boolean; scores: Record<TypeKey, number> } {
	const scores: Record<TypeKey, number> = { lager: 0, fruity: 0, wine: 0, light: 0 };
	let zeroOnly = false;
	for (const q of questions) {
		const opt = q.options.find((o) => o.v === answers[q.key]);
		if (!opt) continue;
		for (const [k, n] of Object.entries(opt.score ?? {})) scores[k as TypeKey] += n ?? 0;
		if (opt.zero) zeroOnly = true;
	}
	const tasteType: Record<string, TypeKey> = { lager: 'lager', fruity: 'fruity', wine: 'wine', clean: 'light' };
	const max = Math.max(...Object.values(scores));
	const tied = TYPE_ORDER.filter((k) => scores[k] === max);
	const preferred = tasteType[answers.taste];
	const type = preferred !== undefined ? (tied.includes(preferred) ? preferred : tied[0]) : tied[0];
	return { type, zeroOnly, scores };
}

/** 유형별 추천 제품 3개. zeroOnly면 0.00 제품만. */
export function picksFor(type: TypeKey, zeroOnly: boolean): (Product & { id: string })[] {
	let ids = types[type].picks;
	if (zeroOnly) ids = ids.filter((id) => products[id]?.zero);
	if (ids.length < 3) {
		const extra = TYPE_ORDER.flatMap((k) => types[k].picks).filter((id) => (!zeroOnly || products[id]?.zero) && !ids.includes(id));
		ids = [...ids, ...extra];
	}
	return [...new Set(ids)].slice(0, 3).map((id) => ({ id, ...products[id] }));
}

export function buyUrl(id: string, type: TypeKey): string {
	const u = new URL(SITE + '/mart-online/');
	u.searchParams.set('utm_source', 'zero_quiz');
	u.searchParams.set('utm_medium', 'referral');
	u.searchParams.set('utm_campaign', 'taste_test');
	u.searchParams.set('utm_content', `${type}_${id}`);
	u.hash = 'buy-' + id;
	return u.toString();
}

/** 서버에서 응답을 검증할 때 쓰는 허용 값 목록 */
export const allowed: Record<string, string[]> = Object.fromEntries(questions.map((q) => [q.key, q.options.map((o) => o.v)]));
