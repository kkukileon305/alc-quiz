import { error } from '@sveltejs/kit';
import { isTypeKey, picksFor, types } from '#lib/quiz.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params, url }) => {
	if (!isTypeKey(params.type)) error(404, '없는 결과 유형이에요');
	const zeroOnly = url.searchParams.get('z') === '1';
	return { result: types[params.type], zeroOnly, picks: picksFor(params.type, zeroOnly) };
};
