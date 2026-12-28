import { neon } from '@neondatabase/serverless';
import { DATABASE_URL } from '$app/env/private';

/** 응답 테이블. 첫 저장 때 없으면 자동으로 만들어요(docs/schema.sql 과 같은 내용). */
const CREATE_TABLE = `
CREATE TABLE IF NOT EXISTS responses (
	id           BIGSERIAL PRIMARY KEY,
	submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
	session_id   TEXT,
	result_type  TEXT NOT NULL,
	zero_only    BOOLEAN NOT NULL DEFAULT false,
	moment       TEXT,
	taste        TEXT,
	reason       TEXT,
	channel      TEXT,
	aware        TEXT,
	age          TEXT,
	utm_source   TEXT,
	utm_medium   TEXT,
	utm_campaign TEXT,
	utm_content  TEXT,
	utm_term     TEXT,
	duration_sec INTEGER,
	device       TEXT
)`;

export const sql = DATABASE_URL ? neon(DATABASE_URL) : null;

let ready: Promise<unknown> | null = null;
export function ensureTable(): Promise<unknown> {
	if (!sql) return Promise.resolve();
	ready ??= sql.query(CREATE_TABLE).catch((e) => {
		ready = null;
		throw e;
	});
	return ready;
}
