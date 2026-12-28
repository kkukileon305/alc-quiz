# ALCskip 제로 드링크 테스트

「나에게 맞는 제로 드링크 찾기」. 질문 6개(마지막 연령대는 선택)에 답하면 4가지 유형 중 하나와 추천 제품 3개를 보여 줘요.
응답 원본은 **Neon(Postgres)**에, 행동 이벤트는 **GA4**에 쌓여서 마케팅 포트폴리오 데이터로 쓸 수 있어요.

- SvelteKit 3 + Svelte 5 + TypeScript
- 배포: Vercel (`@sveltejs/adapter-vercel`)
- DB: Neon Postgres (Vercel Marketplace 연동, `@neondatabase/serverless`)

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run check    # 타입 검사
npm run build
```

## 폴더 구조

| 파일 | 내용 |
|---|---|
| `src/lib/quiz.ts` | 질문, 결과 유형, 점수 계산, 추천 제품, 구매 링크(UTM 포함) |
| `src/lib/products.json` | 제품 22개 (이름·도수·칼로리·이미지·설명) |
| `src/lib/track.ts` | GTM(dataLayer) 이벤트, UTM 기억, 응답 전송 |
| `src/routes/+page.svelte` | 시작 화면 + 질문 |
| `src/routes/result/[type]/+page.svelte` | 결과 페이지(유형마다 공유용 주소와 OG 태그) |
| `src/routes/api/response/+server.ts` | 응답을 검증해서 DB에 저장 |
| `src/lib/server/db.ts` | Neon 연결, 테이블 자동 생성 |
| `src/env.ts` | 환경변수 정의 |
| `docs/schema.sql` | 테이블 구조와 분석 쿼리 예시 |

## 배포 (Vercel + Neon)

1. Vercel 에서 이 저장소를 **Import** → **Deploy** 해요. 프레임워크는 SvelteKit으로 자동 인식돼요.
2. 프로젝트의 **Storage** 탭 → **Create Database** → **Neon** → 무료 플랜으로 만들고, 이 프로젝트에 **Connect** 해요.
   `DATABASE_URL` 환경변수가 자동으로 들어가요. (환경변수 접두어는 비워 두세요)
3. **Deployments → 최신 배포 → Redeploy** 를 한 번 눌러 새 환경변수를 적용해요.
4. 테스트를 한 번 끝까지 해 보면 `responses` 테이블이 자동으로 만들어지고 첫 줄이 저장돼요.

`DATABASE_URL` 이 없으면 저장만 건너뛰고 테스트는 그대로 돼요.

## 응답 데이터 보기

Vercel **Storage → 데이터베이스** 또는 **Neon 콘솔**의 Tables / SQL Editor 에서 볼 수 있어요. CSV 로 내려받을 수도 있어요.
`docs/schema.sql` 에 결과 유형 분포, 순간×이유, 인지도, 채널별 응답, 일별 추이 쿼리를 넣어 뒀어요.

| 열 | 내용 |
|---|---|
| `submitted_at` | 제출 시각 |
| `session_id` | 익명 ID (중복 집계 방지) |
| `result_type` | lager / fruity / wine / light |
| `zero_only` | 0.00 제품만 추천했는지 |
| `moment`, `taste`, `reason`, `channel`, `aware`, `age` | 질문별 답 (`age` 는 건너뛰면 비어 있음) |
| `utm_*` | 유입 채널 |
| `duration_sec`, `device` | 소요 시간, mobile / desktop |

이름·연락처 같은 개인정보는 받지 않아요.

## GA4 이벤트 (GTM 컨테이너 GTM-MSG3ZXQQ)

`src/app.html` 에 GTM 코드가 있고, `src/lib/track.ts` 가 이벤트를 `dataLayer` 에 넣어요. GTM 에서 맞춤 이벤트 트리거 + GA4 이벤트 태그로 GA4 에 보내요.
매개변수 10개(`result_type`, `question`, `answer`, `step`, `zero_only`, `duration_sec`, `entry`, `product_id`, `product_name`, `method`)는 이벤트마다 전부 다시 채워서, 앞 이벤트의 값이 남지 않아요.

| 이벤트 | 보내는 값 | 쓰임 |
|---|---|---|
| `quiz_start` | – | 퍼널 1단계 |
| `quiz_answer` | `question`, `answer`, `step` | 질문별 이탈, 응답 분포 |
| `quiz_complete` | `result_type`, `zero_only`, `duration_sec` | 완료율, 유형 분포 |
| `result_view` | `result_type`, `entry`(quiz / shared_link) | 공유 링크 유입 |
| `click_buy` | `product_id`, `product_name`, `result_type` | **전환(주요 이벤트)** |
| `share` | `method`, `result_type` | 바이럴 |
| `quiz_from_share` | `result_type` | 공유 → 새 참여 |
| `quiz_restart`, `click_all_products` | `result_type` | 재참여, 사이트 유입 |

GA4 에서 `click_buy` 를 **주요 이벤트**로 지정하고, `result_type`·`question`·`answer`·`product_id`·`entry` 를 **맞춤 측정기준**(범위: 이벤트)으로 등록하면 보고서에서 나눠 볼 수 있어요.

### 교차 도메인
테스트(vercel.app)에서 ALCskip 사이트로 넘어갈 때 같은 방문으로 이어 보려면 GA4 → **관리 → 데이터 스트림 → 태그 설정 → 도메인 구성**에 두 도메인을 모두 넣어요.

## 구매 링크
추천 제품의 「파는 곳 보기」는 ALCskip 사이트의 마트·온라인 페이지 해당 제품으로 가요.
`utm_source=zero_quiz&utm_medium=referral&utm_campaign=taste_test&utm_content={유형}_{제품}` 가 붙어서 사이트 GA4 에서도 테스트발 유입을 따로 볼 수 있어요.
