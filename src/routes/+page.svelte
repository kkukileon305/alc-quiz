<script lang="ts">
	import { FOODS, HERO, MOMENTS, QUESTIONS, TASTES, questionUrl, resultFor, type FoodKey, type MomentKey, type QuestionKey, type TasteKey } from '#lib/landing.ts';
	import { getUtm, sendResponse, sessionId, track } from '#lib/track.ts';
	import { tick } from 'svelte';

	let step = $state(0); // 0: 자리, 1: 맛, 2: 안주, 3: 결과
	let moment = $state<MomentKey | null>(null);
	let taste = $state<TasteKey | null>(null);
	let food = $state<FoodKey | null>(null);
	let startedAt = 0;
	let heading = $state<HTMLHeadingElement>();
	let testHead = $state<HTMLHeadingElement>();

	const result = $derived(moment && taste && food ? resultFor(moment, taste, food) : null);

	async function show() {
		await tick();
		// 첫 질문으로 돌아올 때(뒤로·다시 하기)는 소개를 건너뛰고 테스트 위치로
		if (step === 0 && testHead) {
			testHead.scrollIntoView({ block: 'start' });
			testHead.focus({ preventScroll: true });
			return;
		}
		scrollTo(0, 0);
		heading?.focus({ preventScroll: true });
	}

	/** 소개 화면의 '테스트 시작' 버튼: 아래 테스트로 부드럽게 이동 */
	function goTest() {
		track('intro_click');
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		testHead?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
		testHead?.focus({ preventScroll: true });
	}

	function finish(entry: 'first' | 'change') {
		if (!moment || !taste || !food) return;
		const r = resultFor(moment, taste, food);
		const duration = Math.round((Date.now() - startedAt) / 1000);
		const p = { result_type: r.type, product_id: r.id, product_name: r.name, answer: food };
		if (entry === 'first') track('quiz_complete', { ...p, duration_sec: duration });
		track('result_view', { ...p, entry });
		sendResponse({ type: r.type, product: r.id, moment, taste, food, entry, session_id: sessionId(), utm: getUtm(), duration_sec: duration });
	}

	function answer(q: 'moment' | 'taste' | 'food', v: string) {
		if (step === 0 && !startedAt) {
			startedAt = Date.now();
			track('quiz_start');
		}
		track('quiz_answer', { question: q, answer: v, step: step + 1 });
		if (q === 'moment') moment = v as MomentKey;
		if (q === 'taste') taste = v as TasteKey;
		if (q === 'food') food = v as FoodKey;
		step += 1;
		if (step === 3) finish('first');
		show();
	}

	/** 결과에서 안주만 바꾸기 */
	function changeFood(v: FoodKey) {
		track('quiz_answer', { question: 'food', answer: v, step: 3, entry: 'change' });
		food = v;
		finish('change');
		show();
	}

	function back() {
		track('back_click', { step: step + 1 });
		step -= 1;
		show();
	}

	function restart() {
		track('quiz_restart', { result_type: result?.type });
		step = 0;
		moment = taste = food = null;
		startedAt = 0;
		show();
	}

	function ask(q: QuestionKey) {
		if (!result || !food) return;
		// 랜딩의 목표 = mycafe 사이트로 보내기. 버튼 3개 모두 하나의 핵심 이벤트로 재요.
		// destination 으로 어느 버튼(=어느 mycafe 페이지)으로 갔는지 나눠 봐요.
		track('go_mycafe', {
			destination: q,
			result_type: result.type,
			product_id: result.id,
			product_name: result.name,
			answer: food,
			link_url: questionUrl(q, result)
		});
	}
</script>

<svelte:head>
	<title>알쓰도 취향이 있거든요 · 나에게 맞는 논알콜 찾기 · ALCskip</title>
	<meta name="description" content="언제까지 술자리에서 콜라만 마실 건가요? 자리, 맛, 안주 3가지만 고르면 어울리는 알콜 0.00 논알콜과 파는 곳까지 알려 드려요." />
	<meta property="og:title" content="알쓰도 취향이 있거든요 · ALCskip" />
	<meta property="og:description" content="질문 3개면 나에게 어울리는 논알콜을 골라 드려요." />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<main class="lp">
	<header>
		<a class="logo" href="/" aria-label="ALCskip 처음으로"><s>ALC</s>skip</a>
		{#if step > 0}<button class="t" type="button" onclick={back}>뒤로</button>{/if}
	</header>

	{#if step === 0}
		<section class="intro">
			<h1 tabindex="-1" bind:this={heading}>알쓰도<br />취향이<br />있거든요.</h1>
			<p>언제까지 술자리에서 콜라만 마실 건가요?<br />당신에게 어울리는 논알콜을 골라드릴게요.</p>
			<div class="hero" aria-hidden="true">
				{#each HERO as d, i (d.id)}
					<span class="can c{i}" style="background:{d.bg}"><img src={d.img} alt="" /></span>
				{/each}
			</div>
			<button class="o cta" type="button" onclick={goTest}>내 논알콜 찾으러 가기</button>
			<button class="cue" type="button" onclick={goTest} aria-label="아래 테스트로 이동">
				<span>스크롤해서 테스트 시작</span>
				<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
			</button>
		</section>

		<section class="why" aria-label="ALCskip 소개">
			<p class="eyebrow">ALCskip은요</p>
			<h2>술은 못 해도,<br />건배는 같이 하고 싶다면</h2>
			<ul>
				<li><b>0.00</b><span>알콜이 전혀 없는 음료만 골라요. 0.0과 0.00은 달라요.</span></li>
				<li><b>3문항</b><span>자리, 맛, 안주만 고르면 30초 안에 끝나요.</span></li>
				<li><b>어디서</b><span>마트·편의점·식당 어디서 찾는지까지 알려 드려요.</span></li>
			</ul>
		</section>

		<div class="pickers test">
			<p class="step">1 / 3</p>
			<h2 tabindex="-1" bind:this={testHead}>오늘은 어떤 자리인가요?</h2>
			{#each MOMENTS as o (o.key)}
				<button class="o" type="button" onclick={() => answer('moment', o.key)}><span class="ic" aria-hidden="true">{o.icon}</span>{o.label}</button>
			{/each}
			<small>30초면 충분해요. 음료 추천부터 판매처까지!</small>
		</div>
	{:else if step === 1}
		<p class="step">2 / 3</p>
		<h1 class="qh" tabindex="-1" bind:this={heading}>그렇다면<br />어떤 맛이<br />당기세요?</h1>
		<div class="pickers">
			{#each TASTES as o (o.key)}
				<button class="o" type="button" onclick={() => answer('taste', o.key)}><span class="ic" aria-hidden="true">{o.icon}</span>{o.label}</button>
			{/each}
		</div>
	{:else if step === 2}
		<p class="step">3 / 3</p>
		<h1 class="qh" tabindex="-1" bind:this={heading}>오늘 함께<br />먹을 안주는?</h1>
		<div class="pickers g3">
			{#each FOODS as o (o.key)}
				<button class="o tile" type="button" onclick={() => answer('food', o.key)}><span class="big" aria-hidden="true">{o.icon}</span>{o.label}</button>
			{/each}
		</div>
	{:else if result}
		<p class="for">오늘의 맞춤 논알콜</p>
		<h1 class="type" tabindex="-1" bind:this={heading}>{result.title}</h1>
		<div class="card">
			<img src={result.img} alt={result.name} style:background={result.bg} />
			<div class="cb">
				<p class="dn">{result.name}</p>
				<p>{result.why}. {result.tip}.<br />알콜 0.00, 들어 있지 않아요.</p>
			</div>
		</div>

		{#if moment === 'home'}
			<h2 class="s">이렇게 찾으면 돼요</h2>
			<p class="q">편의점에서 “{result.name}”</p>
		{:else}
			<h2 class="s">이렇게 시키면 돼요</h2>
			<p class="q">“{result.name} 있어요?”</p>
		{/if}

		<h2 class="s">또 궁금한 거 있어요?</h2>
		{#each QUESTIONS as q (q.key)}
			<a class="o qq" href={questionUrl(q.key, result)} target="_blank" rel="noopener" onclick={() => ask(q.key)}>
				{q.label}<span aria-hidden="true">→</span>
			</a>
		{/each}

		<h2 class="s">안주가 바뀌었어요?</h2>
		<div class="g">
			{#each FOODS.filter((f) => f.key !== food) as f (f.key)}
				<button class="o" type="button" onclick={() => changeFood(f.key)}>{f.label}</button>
			{/each}
		</div>
		<button class="t again" type="button" onclick={restart}>처음부터 다시 하기</button>
		<small>파는 곳은 가게마다 달라요. 만 19세 이상.</small>
	{/if}
</main>

<style>
	.lp { max-width: 430px; min-height: 100svh; margin: auto; padding: 12px 20px 24px; display: flex; flex-direction: column; }
	header { display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
	.logo { font: 700 28px/1 Gaegu, cursive; color: inherit; text-decoration: none; }
	h1, h2, .o { font-family: 'Black Han Sans', sans-serif; font-weight: 400; margin: 0; outline: 0; }
	h1 { font-size: clamp(42px, 13vw, 56px); line-height: 1.06; margin: 14px 0 12px; }
	h1.qh { font-size: clamp(38px, 11.5vw, 50px); margin-top: 4px; }
	h1.type { font-size: clamp(32px, 9.6vw, 42px); line-height: 1.15; margin: 4px 0 0; }
	h2 { font-size: 30px; line-height: 1.15; }
	p { margin: 0; }
	.step { margin-top: 8px; font-size: 14px; letter-spacing: 1px; }
	.pickers { margin-top: auto; padding-top: 18px; }
	.pickers h2 { padding: 0 0 4px; }
	.for { margin-top: 6px; font-size: 15px; }
	.o { display: flex; align-items: center; gap: 10px; width: 100%; border: 0; border-radius: 10px; background: var(--iv); color: var(--ol); font-size: 22px; line-height: 1.2; padding: 19px 18px; margin-top: 10px; text-align: left; cursor: pointer; text-decoration: none; }
	.o:active { transform: scale(0.99); }
	.ic { flex: none; font-size: 22px; }
	.g3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
	.tile { flex-direction: column; justify-content: center; gap: 8px; margin: 0; padding: 18px 6px; text-align: center; font-size: 18px; min-height: 118px; }
	.big { font-size: 38px; line-height: 1; }
	.qq { justify-content: space-between; }
	.t { background: none; border: 0; font: inherit; color: inherit; min-height: 44px; padding: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
	.again { align-self: center; margin-top: 18px; }
	.card { background: var(--iv); color: var(--ol); border-radius: 14px; overflow: hidden; margin-top: 14px; }
	.card img { display: block; width: 100%; height: clamp(150px, 26vh, 230px); object-fit: contain; padding: 12px 0; }
	.cb { padding: 14px 18px 16px; }
	.dn { font: 400 26px/1.2 'Black Han Sans', sans-serif; margin-bottom: 6px; }
	h2.s { padding-top: 26px; font-size: 28px; }
	.q { font: 400 26px/1.25 'Black Han Sans', sans-serif; background: var(--iv); color: var(--ol); border-radius: 4px 18px 18px 18px; padding: 18px; margin-top: 10px; }
	.g { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
	.g .o { justify-content: center; background: none; color: var(--iv); border: 2px solid var(--iv); font-size: 17px; padding: 16px 4px; margin: 0; text-align: center; }
	small { display: block; font-size: 13px; font-weight: 500; text-align: center; margin-top: 14px; }
	/* 첫 화면 음료 콜라주 */
	.hero { position: relative; height: clamp(120px, 18svh, 160px); margin: 14px -4px 0; }
	.can { position: absolute; top: 50%; width: 27%; aspect-ratio: 3 / 4; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 24px rgb(0 0 0 / 0.35); animation: bob 4.8s ease-in-out infinite; }
	.can img { width: 100%; height: 100%; object-fit: contain; padding: 10% 8%; }
	.c0 { left: 0; --r: -10deg; --y: -58%; animation-delay: 0s; }
	.c1 { left: 18%; --r: 6deg; --y: -36%; z-index: 2; animation-delay: -1.2s; }
	.c2 { left: 37%; --r: -3deg; --y: -64%; z-index: 3; animation-delay: -2.4s; }
	.c3 { left: 55%; --r: 8deg; --y: -40%; z-index: 2; animation-delay: -0.6s; }
	.c4 { right: 0; --r: -7deg; --y: -56%; animation-delay: -3s; }
	.can { transform: translateY(var(--y)) rotate(var(--r)); }
	@keyframes bob { 50% { transform: translateY(calc(var(--y) - 8px)) rotate(calc(var(--r) * 1.15)); } }
	@media (prefers-reduced-motion: reduce) { .can { animation: none; } }
	/* 첫 화면: 소개 → 스크롤 → 테스트 */
	.intro { min-height: calc(100svh - 68px); display: flex; flex-direction: column; padding-bottom: 8px; }
	.intro .hero { flex: 1 0 auto; min-height: clamp(150px, 24svh, 230px); height: auto; margin-top: 18px; }
	.cta { justify-content: center; margin-top: 18px; text-align: center; }
	.cue { display: flex; flex-direction: column; align-items: center; gap: 2px; margin: 10px auto 0; padding: 6px 12px; min-height: 44px; background: none; border: 0; color: inherit; font-size: 13px; font-weight: 500; opacity: 0.85; cursor: pointer; }
	.cue svg { animation: nudge 1.6s ease-in-out infinite; }
	@keyframes nudge { 50% { transform: translateY(6px); } }
	.why { margin-top: 40px; padding: 26px 22px; border-radius: 18px; background: rgb(246 239 224 / 0.07); border: 1px solid rgb(246 239 224 / 0.16); }
	.eyebrow { font-size: 13px; letter-spacing: 1px; opacity: 0.75; }
	.why h2 { font-size: 26px; line-height: 1.25; margin-top: 6px; }
	.why ul { list-style: none; margin: 18px 0 0; padding: 0; display: grid; gap: 14px; }
	.why li { display: grid; grid-template-columns: 74px 1fr; gap: 12px; align-items: baseline; }
	.why li b { font: 400 24px/1 'Black Han Sans', sans-serif; }
	.why li span { font-size: 15px; font-weight: 500; line-height: 1.5; }
	.test { margin-top: 0; padding-top: 48px; scroll-margin-top: 8px; }
	.test h2 { scroll-margin-top: 52px; }
	@media (prefers-reduced-motion: reduce) { .cue svg { animation: none; } }
	:focus-visible { outline: 4px solid #e8c36a; outline-offset: 3px; }
</style>
