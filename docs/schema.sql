-- ALCskip 제로 드링크 테스트 응답 테이블
-- 첫 응답이 들어올 때 서버가 자동으로 만들어요. 미리 만들고 싶으면 Neon SQL Editor 에서 실행하세요.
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
);

-- 자주 쓰는 분석 쿼리 예시 ---------------------------------------------

-- 결과 유형 분포
SELECT result_type, count(*) AS n, round(100.0 * count(*) / sum(count(*)) OVER (), 1) AS pct
FROM responses GROUP BY result_type ORDER BY n DESC;

-- 무알콜이 생각나는 순간 × 이유
SELECT moment, reason, count(*) FROM responses GROUP BY moment, reason ORDER BY count(*) DESC;

-- 0.00/0.0 차이 인지도
SELECT aware, count(*) FROM responses GROUP BY aware;

-- 유입 채널별 응답 수와 평균 소요 시간
SELECT coalesce(utm_source, '(direct)') AS source, count(*) AS n, round(avg(duration_sec)) AS avg_sec
FROM responses GROUP BY 1 ORDER BY n DESC;

-- 일별 응답 수
SELECT date_trunc('day', submitted_at AT TIME ZONE 'Asia/Seoul') AS day, count(*) FROM responses GROUP BY 1 ORDER BY 1;
