# ALCskip 제로 드링크 테스트

「나에게 맞는 제로 드링크 찾기」. 질문 6개(마지막 연령대는 선택)에 답하면 4가지 유형 중 하나와 추천 제품 3개를 보여 줘요.
응답은 **GA4 이벤트**와 **구글 시트 한 줄**로 동시에 쌓여서 마케팅 포트폴리오 데이터로 쓸 수 있어요.

- SvelteKit 3 + Svelte 5 + TypeScript
- 배포: Vercel (`@sveltejs/adapter-vercel`)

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
| `src/routes/api/response/+server.ts` | 응답을 검증해서 구글 시트로 전달 |
| `src/env.ts` | 환경변수 정의 |
| `docs/apps-script.gs` | 구글 시트에 붙일 Apps Script |

## 배포 (Vercel)

1. Vercel에서 이 저장소를 **Import** 해요. 프레임워크는 SvelteKit으로 자동 인식돼요.
2. **Settings → Environment Variables** 에 두 값을 넣어요.
   - `SHEET_WEBHOOK_URL`: Apps Script 웹 앱 URL
   - `SHEET_SECRET`: `docs/apps-script.gs` 의 `SECRET` 과 같은 문자열
3. 다시 배포하면 끝이에요. 환경변수가 없으면 시트 기록만 건너뛰고 테스트는 그대로 돼요.

## 구글 시트 연결

1. 새 구글 시트 → **확장 프로그램 → Apps Script** → `docs/apps-script.gs` 내용 붙여 넣기
2. `SECRET` 을 긴 임의 문자열로 바꾸기
3. **배포 → 새 배포 → 웹 앱**, 실행 사용자 **나**, 액세스 **모든 사용자** → 배포
4. 나온 URL 을 Vercel 의 `SHEET_WEBHOOK_URL` 에 넣기

시트의 `responses` 탭에 아래 열로 한 줄씩 쌓여요.
`submitted_at, session_id, result_type, zero_only, moment, taste, reason, channel, aware, age, utm_source, utm_medium, utm_campaign, utm_content, utm_term, duration_sec, device`

이름·연락처 같은 개인정보는 받지 않아요. `session_id` 는 중복 집계를 막는 익명 ID예요.

## GA4 이벤트

`src/app.html` 에 GTM 코드가 들어 있어요(지금은 ALCskip 컨테이너 GTM-KCHRRQGH, 테스트 전용 컨테이너를 만들면 ID만 바꿔요).
GTM 에서 **맞춤 이벤트 트리거**(이벤트 이름 그대로) + **GA4 이벤트 태그**를 만들면 GA4 로 들어가요.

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

GA4 에서 `click_buy` 를 **주요 이벤트**로 지정하고, `result_type`·`question`·`answer`·`product_id` 를 **맞춤 측정기준**으로 등록하면 보고서에서 나눠 볼 수 있어요.

## 구매 링크
추천 제품의 「파는 곳 보기」는 ALCskip 사이트의 마트·온라인 페이지 해당 제품으로 가요.
`utm_source=zero_quiz&utm_medium=referral&utm_campaign=taste_test&utm_content={유형}_{제품}` 가 붙어서 사이트 GA4 에서도 테스트발 유입을 따로 볼 수 있어요.
