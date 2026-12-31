import products from '#lib/products.json';
import { SITE } from '#lib/site.ts';

export type MomentKey = 'friends' | 'hoesik' | 'date' | 'home';
export type TasteKey = 'citrus' | 'crisp' | 'fruity' | 'rich' | 'unsure';
export type FoodKey = 'chicken' | 'meat' | 'spicy' | 'pizza' | 'light' | 'none';
export type TypeKey = 'crisp' | 'citrus' | 'fruity' | 'rich';
export type DrinkId = 'terra-zero' | 'cass-all-zero' | 'hite-zero' | 'cass-lemon-zero' | 'hite-pomelo' | 'lpb-syrah' | 'lpb-blanc';
export type QuestionKey = 'where_buy' | 'no_restaurant' | 'is_zero';

export type Option<K extends string> = { key: K; label: string; icon: string };

/** 1번: 오늘은 어떤 자리인가요? */
export const MOMENTS: Option<MomentKey>[] = [
	{ key: 'friends', label: '친구들과 즐거운 술자리', icon: '👯' },
	{ key: 'hoesik', label: '피할 수 없는 회사 회식', icon: '💼' },
	{ key: 'date', label: '분위기 좋은 데이트', icon: '💗' },
	{ key: 'home', label: '집에서 즐기는 혼자만의 시간', icon: '🏠' }
];

/** 2번: 그렇다면 어떤 맛이 당기세요? */
export const TASTES: Option<TasteKey>[] = [
	{ key: 'citrus', label: '톡 쏘고 상큼한 맛', icon: '🍋' },
	{ key: 'crisp', label: '시원하고 쌉싸름한 맛', icon: '🍺' },
	{ key: 'fruity', label: '달콤하고 과일 향이 나는 맛', icon: '🍓' },
	{ key: 'rich', label: '깊고 풍부한 맛', icon: '🍷' },
	{ key: 'unsure', label: '아직 잘 모르겠어요', icon: '🎲' }
];

/** 3번: 오늘 함께 먹을 안주는? */
export const FOODS: Option<FoodKey>[] = [
	{ key: 'chicken', label: '치킨', icon: '🍗' },
	{ key: 'meat', label: '고기', icon: '🥩' },
	{ key: 'spicy', label: '매운 음식', icon: '🌶️' },
	{ key: 'pizza', label: '피자', icon: '🍕' },
	{ key: 'light', label: '가벼운 안주', icon: '🧀' },
	{ key: 'none', label: '음료만', icon: '🥤' }
];

/** 결과 유형 이름 */
export const TYPES: Record<TypeKey, string> = {
	crisp: '분위기는 즐기고 싶은 청량파!',
	citrus: '기분 전환이 필요한 상큼파!',
	fruity: '달달하게 즐기는 과일파!',
	rich: '분위기까지 챙기는 와인파!'
};

/** 유형 × 안주 → 추천 음료 (모두 알콜 0.00) */
const PICK: Record<TypeKey, Record<FoodKey, DrinkId>> = {
	crisp: { chicken: 'terra-zero', meat: 'cass-all-zero', spicy: 'hite-zero', pizza: 'terra-zero', light: 'hite-zero', none: 'cass-all-zero' },
	citrus: { chicken: 'cass-lemon-zero', meat: 'cass-lemon-zero', spicy: 'cass-lemon-zero', pizza: 'cass-lemon-zero', light: 'cass-lemon-zero', none: 'cass-lemon-zero' },
	fruity: { chicken: 'hite-pomelo', meat: 'hite-pomelo', spicy: 'hite-pomelo', pizza: 'hite-pomelo', light: 'hite-pomelo', none: 'hite-pomelo' },
	rich: { chicken: 'lpb-blanc', meat: 'lpb-syrah', spicy: 'lpb-blanc', pizza: 'lpb-syrah', light: 'lpb-blanc', none: 'lpb-syrah' }
};

/** 음료마다 한 줄 소개 */
const DRINK_WHY: Record<DrinkId, string> = {
	'terra-zero': '맥아 풍미에 탄산이 강해서 진짜 맥주 같은 느낌이에요',
	'cass-all-zero': '칼로리·당류 0인데 깔끔한 라거 맛이에요',
	'hite-zero': '가볍고 청량해서 부담 없이 마시기 좋아요',
	'cass-lemon-zero': '레몬 산미가 톡 쏘고 살짝 달콤해요',
	'hite-pomelo': '포멜로 향이 은은하게 나는 달콤한 맛이에요',
	'lpb-syrah': '붉은 과일과 후추 향이 나는 레드 와인 스타일이에요',
	'lpb-blanc': '산미와 과일 향이 산뜻한 화이트 와인 스타일이에요'
};

/** 안주와 어울리는 이유 */
const FOOD_TIP: Record<FoodKey, string> = {
	chicken: '튀김 기름기를 탄산이 깔끔하게 잡아 줘요',
	meat: '고기의 고소함과 기름기에 잘 어울려요',
	spicy: '매운맛을 시원하게 식혀 줘요',
	pizza: '치즈와 토마토의 진한 맛에 잘 어울려요',
	light: '치즈나 과일 같은 가벼운 안주와 산뜻하게 맞아요',
	none: '안주 없이 음료만 마셔도 맛있어요'
};

const P = products as Record<string, { name: string; img: string }>;
const BG: Record<DrinkId, string> = {
	'terra-zero': '#E5E8D7', 'cass-all-zero': '#E0E7ED', 'hite-zero': '#E9E7E1',
	'cass-lemon-zero': '#EEF0D2', 'hite-pomelo': '#F3E1E3', 'lpb-syrah': '#ECDEDF', 'lpb-blanc': '#EFEAD8'
};

export type Result = { type: TypeKey; title: string; id: DrinkId; name: string; img: string; bg: string; why: string; tip: string };

/** 맛이 유형을 정하고, '잘 모르겠어요'는 데이트면 와인파, 그 외엔 청량파로 시작해요. 안주가 그 안에서 음료를 골라요. */
export function resultFor(moment: MomentKey, taste: TasteKey, food: FoodKey): Result {
	const type: TypeKey = taste === 'unsure' ? (moment === 'date' ? 'rich' : 'crisp') : taste;
	const id = PICK[type][food];
	return { type, title: TYPES[type], id, name: P[id].name.replace(' (캔)', ''), img: P[id].img, bg: BG[id], why: DRINK_WHY[id], tip: FOOD_TIP[food] };
}

/** 첫 화면 콜라주에 쓰는 음료 (맥주·레몬·과일·와인 골고루) */
export const HERO: { id: DrinkId; img: string; bg: string }[] = (['terra-zero', 'cass-lemon-zero', 'lpb-syrah', 'hite-pomelo', 'lpb-blanc'] as DrinkId[]).map((id) => ({ id, img: P[id].img, bg: BG[id] }));

export const isKey = <K extends string>(list: Option<K>[], v: unknown): v is K => list.some((o) => o.key === v);
export const isTypeKey = (v: unknown): v is TypeKey => typeof v === 'string' && v in TYPES;
export const isDrinkId = (v: unknown): v is DrinkId => typeof v === 'string' && v in DRINK_WHY;

/** 결과 아래 질문 버튼 3개 */
export const QUESTIONS: { key: QuestionKey; label: string }[] = [
	{ key: 'where_buy', label: '어디서 사?' },
	{ key: 'no_restaurant', label: '식당에 없으면 어떡해?' },
	{ key: 'is_zero', label: '진짜 알콜 없어?' }
];

/**
 * 질문별 ALCskip 페이지 주소. UTM으로 어떤 유형·음료·질문에서 넘어왔는지 남겨요.
 * - 어디서 사? → 마트·온라인 구매처의 해당 제품
 * - 식당에 없으면? → 무알콜 메뉴가 있는 식당·바 지도
 * - 진짜 알콜 없어? → 제로 드링크 전체의 해당 제품 도수와 출처
 */
export function questionUrl(q: QuestionKey, r: Result): string {
	const path = q === 'where_buy' ? '/mart-online/' : q === 'no_restaurant' ? '/restaurant-bar-map/' : '/products/';
	const u = new URL(SITE + path);
	u.searchParams.set('utm_source', 'zero_quiz');
	u.searchParams.set('utm_medium', 'referral');
	u.searchParams.set('utm_campaign', 'taste_quiz');
	u.searchParams.set('utm_content', `${q}_${r.type}_${r.id}`);
	if (q === 'where_buy') u.hash = 'buy-' + r.id;
	if (q === 'is_zero') u.hash = r.id;
	return u.toString();
}
