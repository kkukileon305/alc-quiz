export type TypeKey = 'lager' | 'fruity' | 'wine' | 'light';

export interface Product {
	name: string;
	abv: string;
	zero: boolean;
	kcal: string;
	img: string;
	desc: string;
}

export interface Option {
	v: string;
	label: string;
	score?: Partial<Record<TypeKey, number>>;
	/** 이 답을 고르면 알코올 0.00 제품만 추천 */
	zero?: boolean;
}

export interface Question {
	key: string;
	q: string;
	sub?: string;
	options: Option[];
	optional?: boolean;
}

export interface ResultType {
	key: TypeKey;
	name: string;
	emoji: string;
	line: string;
	desc: string;
	picks: string[];
}

export type Answers = Record<string, string>;
