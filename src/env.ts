import { defineEnvVars } from '@sveltejs/kit/env';

/** Vercel → Storage 에서 Neon 을 연결하면 DATABASE_URL 이 자동으로 들어와요. */
export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'Neon Postgres 접속 주소 (Vercel Marketplace 연동 시 자동 입력)',
		schema: (v) => v || undefined
	}
});
