import { redirect } from '@sveltejs/kit';

/** 예전 결과 페이지(공유 링크)로 들어오면 새 랜딩으로 보내요. */
export function load(): never {
	redirect(301, '/');
}
