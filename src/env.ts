import { defineEnvVars } from '@sveltejs/kit/env';

/** Vercel → Settings → Environment Variables 에 넣는 값 */
export const variables = defineEnvVars({
	SHEET_WEBHOOK_URL: {
		description: '응답을 기록할 Google Apps Script 웹 앱 URL',
		schema: (v) => v || undefined
	},
	SHEET_SECRET: {
		description: 'Apps Script 의 SECRET 과 같은 문자열',
		schema: (v) => v || undefined
	}
});
