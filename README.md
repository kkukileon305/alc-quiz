# ALCskip 회식 무알콜 랜딩

「회식 때 뭘로 짠하지?」. 회식 안주(치킨·삼겹살·떡볶이·안주 없이)를 하나 고르면 알콜 0.00 음료 하나를 골라 이유와 주문하는 말까지 보여 줘요.
결과 아래 「어디서 사?」「식당에 없으면 어떡해?」「진짜 알콜 없어?」 버튼은 ALCskip 사이트의 해당 페이지로 이동해요.
선택 기록은 **Neon(Postgres)**에, 행동 이벤트는 **GA4**에 쌓여서 마케팅 포트폴리오 데이터로 쓸 수 있어요.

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
| `src/lib/landing.ts` | 안주 4개 → 추천 음료·이유, 질문 버튼 3개와 이동 주소(UTM 포함) |
| `src/lib/site.ts` | 사이트 주소, 대표 주소, 운영자 정보 |
| `src/lib/products.json` | 제품 22개 (이름·도수·칼로리·이미지·설명) |
| `src/lib/track.ts` | GA4(gtag) 이벤트, UTM 기억, 선택 기록 전송 |
| `src/routes/+page.svelte` | 안주 고르기 → 추천 결과 (한 페이지) |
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
| `result_type` | 추천 음료 (terra-zero / cass-all-zero / hite-zero). 예전 퀴즈 기록은 lager 등 유형 |
| `moment` | 랜딩 기록은 `hoesik` (예전 퀴즈 기록은 상황 답) |
| `taste` | 고른 안주 (chicken / pork / tteokbokki / none) |
| `reason` | `first`(처음 고름) / `change`(결과에서 안주 바꿈) |
| `utm_*` | 유입 채널 |
| `duration_sec`, `device` | 소요 시간, mobile / desktop |

이름·연락처 같은 개인정보는 받지 않아요.

## GA4 이벤트 (G-WVW3DWV574)

`src/app.html` 에 GA4 gtag.js 코드가 있고, `src/lib/track.ts` 가 `gtag('event', 이름, 값)` 으로 GA4 에 직접 보내요. GTM 은 쓰지 않아요.

| 이벤트 | 보내는 값 | 쓰임 |
|---|---|---|
| `food_select` | `question`(food), `answer`(안주), `entry`(first / change) | 시작률, 안주 분포 |
| `result_view` | `product_id`, `product_name`, `answer`, `entry` | 추천 노출 |
| `click_buy` | `product_id`, `product_name`, `answer` | 「어디서 사?」 클릭. **전환(주요 이벤트)** |
| `click_question` | `question`(no_restaurant / is_zero), `product_id`, `product_name`, `answer` | 「식당에 없으면?」「진짜 알콜 없어?」 클릭 |
| `back_click` | `answer` | 결과에서 뒤로 |

GA4 에서 `click_buy` 를 **주요 이벤트**로 지정하고, `question`·`answer`·`product_id`·`entry` 를 **맞춤 측정기준**(범위: 이벤트)으로 등록하면 보고서에서 나눠 볼 수 있어요.

### 교차 도메인
랜딩(vercel.app)에서 ALCskip 사이트로 넘어갈 때 같은 방문으로 이어 보려면 GA4 → **관리 → 데이터 스트림 → 태그 설정 → 도메인 구성**에 두 도메인을 모두 넣어요.

## ALCskip 이동 링크
| 버튼 | 이동 |
|---|---|
| 어디서 사? | 마트·온라인 페이지의 해당 제품 (`/mart-online/#buy-{제품}`) |
| 식당에 없으면 어떡해? | 식당·바 지도 (`/restaurant-bar-map/`) |
| 진짜 알콜 없어? | 제로 드링크 전체의 해당 제품 도수·출처 (`/products/#{제품}`) |

모든 링크에 `utm_source=zero_quiz&utm_medium=referral&utm_campaign=hoesik_landing&utm_content={질문}_{안주}_{제품}` 가 붙어서 사이트 GA4 에서도 랜딩발 유입을 따로 볼 수 있어요.
