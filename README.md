# ALCskip 논알콜 취향 테스트 (광고 랜딩)

「알쓰도 취향이 있거든요.」 자리 → 맛 → 안주 3가지를 고르면 어울리는 알콜 0.00 음료 하나를 골라 이유와 주문하는 말까지 보여 줘요.
**랜딩의 목표는 ALCskip 사이트(mycafe24)로 보내는 것**이에요. 결과 아래 「어디서 사?」「식당에 없으면 어떡해?」「진짜 알콜 없어?」 버튼이 사이트의 해당 페이지로 이동해요.
선택 기록은 **Neon(Postgres)**에, 행동 이벤트는 **GA4**에 쌓여요.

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
| `src/lib/landing.ts` | 자리 4 · 맛 5 · 안주 6 → 결과 유형 4개·추천 음료 7개, 질문 버튼 3개와 이동 주소(UTM 포함) |
| `src/lib/site.ts` | 사이트 주소, 대표 주소, 운영자 정보 |
| `src/lib/products.json` | 제품 22개 (이름·도수·칼로리·이미지·설명) |
| `src/lib/track.ts` | GA4(gtag) 이벤트, UTM 기억, 선택 기록 전송 |
| `src/routes/+page.svelte` | 질문 3개 → 추천 결과 (한 페이지) |
| `src/routes/result/[type]/+page.ts` | 예전 퀴즈 결과 주소 → 첫 화면으로 301 이동 |
| `src/routes/api/response/+server.ts` | 선택 기록을 검증해서 DB에 저장 |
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
| `result_type` | 결과 유형 (crisp / citrus / fruity / rich) |
| `moment` | 자리 (friends / hoesik / date / home) |
| `taste` | 맛 (citrus / crisp / fruity / rich / unsure) |
| `reason` | 안주 (chicken / meat / spicy / pizza / light / none) |
| `channel` | 추천 음료 id |
| `aware` | `first`(처음) / `change`(결과에서 안주 바꿈) |
| `utm_*` | 유입 채널 |
| `duration_sec`, `device` | 소요 시간, mobile / desktop |

예전 버전의 기록은 열 의미가 달라요(제출 시각으로 구분).

이름·연락처 같은 개인정보는 받지 않아요.

## GA4 이벤트 (G-WVW3DWV574)

`src/app.html` 에 GA4 gtag.js 코드가 있고, `src/lib/track.ts` 가 `gtag('event', 이름, 값)` 으로 GA4 에 직접 보내요. GTM 은 쓰지 않아요.

| 이벤트 | 보내는 값 | 쓰임 |
|---|---|---|
| `quiz_start` | – | 첫 답을 고름 (시작률) |
| `quiz_answer` | `question`(moment / taste / food), `answer`, `step` | 단계별 이탈, 답 분포 |
| `quiz_complete` | `result_type`, `product_id`, `product_name`, `answer`, `duration_sec` | 완료율 |
| `result_view` | 위 값 + `entry`(first / change) | 추천 노출 |
| **`go_mycafe`** | `destination`(where_buy / no_restaurant / is_zero), `result_type`, `product_id`, `product_name`, `answer`, `link_url` | **ALCskip 사이트로 이동. 핵심 전환(주요 이벤트)** |
| `intro_click` | – | 첫 화면 「내 논알콜 찾으러 가기」 또는 스크롤 안내를 눌러 테스트로 이동 |
| `back_click`, `quiz_restart` | `step` / `result_type` | 뒤로, 다시 하기 |

퍼널: `page_view → quiz_start → quiz_complete → go_mycafe`.
GA4 에서 `go_mycafe` 를 **주요 이벤트**로 지정하고, `destination` 을 **맞춤 측정기준**(범위: 이벤트)으로 추가해요.

### 사이트 도착 확인
`go_mycafe` 는 「클릭」까지 재요. 실제 도착은 ALCskip 사이트 GA4 에서 `세션 소스 = zero_quiz` 로 확인해요 (모든 링크에 UTM).
클릭 수와 도착 세션 수를 비교하면 이동 중 이탈도 볼 수 있어요.

### 교차 도메인
랜딩(vercel.app)에서 ALCskip 사이트로 넘어갈 때 같은 방문으로 이어 보려면 GA4 → **관리 → 데이터 스트림 → 태그 설정 → 도메인 구성**에 두 도메인을 모두 넣어요.

## ALCskip 이동 링크
| 버튼 | 이동 |
|---|---|
| 어디서 사? | 마트·온라인 페이지의 해당 제품 (`/mart-online/#buy-{제품}`) |
| 식당에 없으면 어떡해? | 식당·바 지도 (`/restaurant-bar-map/`) |
| 진짜 알콜 없어? | 제로 드링크 전체의 해당 제품 도수·출처 (`/products/#{제품}`) |

모든 링크에 `utm_source=zero_quiz&utm_medium=referral&utm_campaign=taste_quiz&utm_content={질문}_{유형}_{제품}` 가 붙어서 사이트 GA4 에서도 랜딩발 유입을 따로 볼 수 있어요.
