<script lang="ts">
	import { FOODS, MOMENTS, QUESTIONS, TASTES, questionUrl, resultFor, type FoodKey, type MomentKey, type QuestionKey, type TasteKey } from '#lib/landing.ts';
	import { getUtm, sendResponse, sessionId, track } from '#lib/track.ts';
	import { tick } from 'svelte';
	import Logo from '#lib/Logo.svelte';
	import { SITE } from '#lib/site.ts';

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
	<meta property="og:image" content="{SITE}/wp-content/uploads/2026/12/alcskip-og.jpg" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="ALCskip 로고와 '알콜은 스킵, 건배는 킵!' 문구" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="{SITE}/wp-content/uploads/2026/12/alcskip-og.jpg" />
</svelte:head>

<main class="lp">
	{#if step > 0}
		<header>
			<a class="home" href="/" aria-label="ALCskip 처음으로"><Logo /></a>
			<button class="t" type="button" onclick={back}>뒤로</button>
		</header>
	{/if}

	{#if step === 0}
		<section class="intro">
			<div class="brand"><Logo stacked /></div>
			<h1 tabindex="-1" bind:this={heading}>술은 싫고<br /><em>콜라는 지겹고</em></h1>
			<div class="icard">
				<p class="card-t">ALCskip이 대신 해드려요</p>
				<ol>
					<li><span class="n">1</span><div><b>골라주고</b><span>자리에 맞는 논알콜 추천</span></div></li>
					<li><span class="n">2</span><div><b>찾아주고</b><span>전국 논알콜 매장 지도</span></div></li>
					<li><span class="n">3</span><div><b>맞춰줘요</b><span>안주 14가지 궁합</span></div></li>
				</ol>
			</div>
			<button class="go" type="button" onclick={goTest}>나만의 논알콜 찾기</button>
			<button class="cue" type="button" onclick={goTest} aria-label="아래 테스트로 이동">
				<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
			</button>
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
	.home { text-decoration: none; display: inline-flex; }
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
	/* 첫 화면: 소개 화면 (한 화면 꽉 차게) */
	.intro { --ink: #262a1c; --bur: #8a1f3a; margin: -12px calc(50% - 50vw) 0; padding: max(28px, 5svh) max(20px, calc(50vw - 215px)) 10px; min-height: 100svh; display: flex; flex-direction: column; align-items: stretch; justify-content: center; gap: clamp(18px, 3.4svh, 32px); color: var(--iv); text-align: center; }
	.brand { display: flex; justify-content: center; }
	.intro h1 { font-size: clamp(40px, min(13.5vw, 7.4svh), 60px); line-height: 1.12; margin: 0; letter-spacing: -1px; }
	.intro h1 em { font-style: normal; color: #f5dc6e; }
	.icard { background: #f7f1e3; color: var(--ink); border-radius: 26px; padding: 22px 22px 10px; text-align: left; }
	.card-t { text-align: center; font-size: 19px; font-weight: 700; margin-bottom: 8px; }
	.icard ol { list-style: none; margin: 0; padding: 0; }
	.icard li { display: flex; align-items: center; gap: 18px; padding: 14px 4px; }
	.icard li + li { border-top: 1.5px solid #e6dcc4; }
	.icard .n { flex: none; display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; background: var(--bur); color: #f7f1e3; font: 700 22px/1 'Noto Sans KR', sans-serif; }
	.icard b { display: block; font: 400 26px/1.2 'Black Han Sans', sans-serif; }
	.icard li span:not(.n) { display: block; margin-top: 2px; font-size: 16px; font-weight: 500; }
	.go { width: 100%; min-height: 64px; border: 0; border-radius: 999px; background: var(--iv); color: var(--ol); font: 400 25px/1 'Black Han Sans', sans-serif; letter-spacing: 1px; cursor: pointer; }
	/* 키 작은 화면(아이폰 SE 등): 버튼까지 첫 화면에 들어오게 촘촘하게 */
	@media (max-height: 720px) {
		.intro { gap: 14px; padding-top: 16px; }
		.icard { padding: 16px 18px 6px; border-radius: 22px; }
		.card-t { font-size: 17px; margin-bottom: 4px; }
		.icard li { padding: 9px 4px; gap: 14px; }
		.icard .n { width: 40px; height: 40px; font-size: 19px; }
		.icard b { font-size: 22px; }
		.icard li span:not(.n) { font-size: 15px; }
		.go { min-height: 56px; font-size: 22px; }
	}
	.go:active { transform: scale(0.99); }
	.cue { display: grid; place-items: center; margin: -10px auto 0; width: 44px; height: 44px; background: none; border: 0; color: var(--iv); opacity: 0.6; cursor: pointer; }
	.cue svg { animation: nudge 1.6s ease-in-out infinite; }
	@keyframes nudge { 50% { transform: translateY(6px); } }
	@media (prefers-reduced-motion: reduce) { .cue svg { animation: none; } }
	.test { margin-top: 0; padding-top: 24px; scroll-margin-top: 8px; }
	.test h2 { scroll-margin-top: 52px; }
	:focus-visible { outline: 4px solid #e8c36a; outline-offset: 3px; }
</style>
