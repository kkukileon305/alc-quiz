import products from '#lib/products.json';
import { SITE } from '#lib/site.ts';

export type DrinkId = 'terra-zero' | 'cass-all-zero' | 'hite-zero';
export type FoodKey = 'chicken' | 'pork' | 'tteokbokki' | 'none';
export type QuestionKey = 'where_buy' | 'no_restaurant' | 'is_zero';

export type Drink = { id: DrinkId; name: string; img: string; bg: string };
export type Food = { key: FoodKey; label: string; drink: DrinkId; why: string };

const P = products as Record<string, { name: string; img: string }>;
const drink = (id: DrinkId, bg: string): Drink => ({ id, name: P[id].name.replace(' (캔)', ''), img: P[id].img, bg });

/** 추천에 쓰는 0.00 음료 3종 */
export const DRINKS: Record<DrinkId, Drink> = {
	'terra-zero': drink('terra-zero', '#E5E8D7'),
	'cass-all-zero': drink('cass-all-zero', '#E0E7ED'),
	'hite-zero': drink('hite-zero', '#E9E7E1')
};

/** 회식 안주 → 추천 음료와 이유 */
export const FOODS: Food[] = [
	{ key: 'chicken', label: '치킨', drink: 'terra-zero', why: '튀김 기름기를 탄산이 깔끔하게 잡아 줘요' },
	{ key: 'pork', label: '삼겹살', drink: 'cass-all-zero', why: '고소한 고기에 맥주맛이 잘 어울려요' },
	{ key: 'tteokbokki', label: '떡볶이', drink: 'hite-zero', why: '매울 땐 가볍고 시원한 게 좋아요' },
	{ key: 'none', label: '안주 없이', drink: 'hite-zero', why: '깔끔하고 가볍게 마시기 좋아요' }
];

export const isFoodKey = (v: unknown): v is FoodKey => FOODS.some((f) => f.key === v);
export const isDrinkId = (v: unknown): v is DrinkId => typeof v === 'string' && v in DRINKS;

/** 결과 아래 질문 버튼 3개와 ALCskip 이동 페이지 */
export const QUESTIONS: { key: QuestionKey; label: string }[] = [
	{ key: 'where_buy', label: '어디서 사?' },
	{ key: 'no_restaurant', label: '식당에 없으면 어떡해?' },
	{ key: 'is_zero', label: '진짜 알콜 없어?' }
];

/**
 * 질문별 ALCskip 페이지 주소. UTM으로 어떤 안주·음료·질문에서 넘어왔는지 남겨요.
 * - 어디서 사? → 마트·온라인 구매처의 해당 제품
 * - 식당에 없으면? → 무알콜 메뉴가 있는 식당·바 지도
 * - 진짜 알콜 없어? → 제로 드링크 전체의 해당 제품 도수와 출처
 */
export function questionUrl(q: QuestionKey, id: DrinkId, food: FoodKey): string {
	const path = q === 'where_buy' ? '/mart-online/' : q === 'no_restaurant' ? '/restaurant-bar-map/' : '/products/';
	const u = new URL(SITE + path);
	u.searchParams.set('utm_source', 'zero_quiz');
	u.searchParams.set('utm_medium', 'referral');
	u.searchParams.set('utm_campaign', 'hoesik_landing');
	u.searchParams.set('utm_content', `${q}_${food}_${id}`);
	if (q === 'where_buy') u.hash = 'buy-' + id;
	if (q === 'is_zero') u.hash = id;
	return u.toString();
}
