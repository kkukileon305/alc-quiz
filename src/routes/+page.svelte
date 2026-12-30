<script lang="ts">
	import { DRINKS, FOODS, QUESTIONS, questionUrl, type Food, type QuestionKey } from '#lib/landing.ts';
	import { getUtm, sendResponse, sessionId, track } from '#lib/track.ts';
	import { tick } from 'svelte';

	let food = $state<Food | null>(null);
	let startedAt = 0;
	let heading = $state<HTMLHeadingElement>();

	const drink = $derived(food ? DRINKS[food.drink] : null);

	async function show() {
		await tick();
		scrollTo(0, 0);
		heading?.focus({ preventScroll: true });
	}

	/** 안주 선택: 처음 고를 때(first)와 결과에서 바꿀 때(change)를 나눠서 기록해요 */
	function pick(f: Food, entry: 'first' | 'change') {
		if (!startedAt) startedAt = Date.now();
		food = f;
		const d = DRINKS[f.drink];
		track('food_select', { question: 'food', answer: f.key, entry });
		track('result_view', { product_id: d.id, product_name: d.name, answer: f.key, entry });
		sendResponse({
			type: d.id,
			food: f.key,
			entry,
			session_id: sessionId(),
			utm: getUtm(),
			duration_sec: Math.round((Date.now() - startedAt) / 1000)
		});
		show();
	}

	function back() {
		track('back_click', { answer: food?.key });
		food = null;
		show();
	}

	function ask(q: QuestionKey) {
		if (!food || !drink) return;
		const p = { product_id: drink.id, product_name: drink.name, answer: food.key };
		// '어디서 사?'는 구매 의향이라 기존 핵심 전환 이름(click_buy)을 그대로 써요
		if (q === 'where_buy') track('click_buy', p);
		else track('click_question', { ...p, question: q });
	}
</script>

<svelte:head>
	<title>회식 때 뭘로 짠하지? 안주별 무알콜 0.00 추천 · ALCskip</title>
	<meta name="description" content="회식 안주만 고르면 알콜 0.00 무알콜 맥주를 골라 드려요. 추천 이유와 주문하는 말, 파는 곳까지 한 화면에서 확인하세요." />
	<meta property="og:title" content="회식 때 뭘로 짠하지? · ALCskip" />
	<meta property="og:description" content="안주만 고르면 알콜 0.00 무알콜을 골라 드려요." />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<main class="lp">
	<header>
		<a class="logo" href="/" aria-label="ALCskip 처음으로"><s>ALC</s>skip</a>
		{#if food}<button class="t" type="button" onclick={back}>뒤로</button>{/if}
	</header>

	{#if !food}
		<h1 tabindex="-1" bind:this={heading}>회식 때<br />뭘로<br />짠하지?</h1>
		<p>안주만 고르면 논알콜을 골라 드려요.<br />알콜 0.00인 것만 골라요.</p>
		<div class="pickers">
			<h2>안주가 뭐예요?</h2>
			{#each FOODS as f (f.key)}
				<button class="o" type="button" onclick={() => pick(f, 'first')}>{f.label}</button>
			{/each}
		</div>
	{:else if drink}
		<p class="for">{food.key === 'none' ? '안주 없을 땐' : food.label + '엔'}</p>
		<h1 class="name" tabindex="-1" bind:this={heading}>{drink.name}</h1>
		<div class="card">
			<img src={drink.img} alt={drink.name} style:background={drink.bg} />
			<p>{food.why}.<br />알콜 0.00, 들어 있지 않아요.</p>
		</div>

		<h2 class="s">이렇게 시키면 돼요</h2>
		<p class="q">“{drink.name} 있어요?”</p>

		<h2 class="s">또 궁금한 거 있어요?</h2>
		{#each QUESTIONS as q (q.key)}
			<a class="o qq" href={questionUrl(q.key, drink.id, food.key)} target="_blank" rel="noopener" onclick={() => ask(q.key)}>
				{q.label}<span aria-hidden="true">→</span>
			</a>
		{/each}

		<h2 class="s">안주가 바뀌었어요?</h2>
		<div class="g">
			{#each FOODS.filter((f) => f.key !== food?.key) as f (f.key)}
				<button class="o" type="button" onclick={() => pick(f, 'change')}>{f.label}</button>
			{/each}
		</div>
		<small>파는 곳은 가게마다 달라요. 만 19세 이상.</small>
	{/if}
</main>

<style>
	.lp { max-width: 430px; min-height: 100svh; margin: auto; padding: 12px 20px 24px; display: flex; flex-direction: column; }
	header { display: flex; justify-content: space-between; align-items: center; min-height: 44px; }
	.logo { font: 700 28px/1 Gaegu, cursive; color: inherit; text-decoration: none; }
	h1, h2, .o { font-family: 'Black Han Sans', sans-serif; font-weight: 400; margin: 0; outline: 0; }
	h1 { font-size: clamp(42px, 13vw, 56px); line-height: 1.06; margin: 14px 0 12px; }
	h1.name { margin: 2px 0 0; }
	h2 { font-size: 32px; line-height: 1.1; }
	p { margin: 0; }
	.pickers { margin-top: auto; padding-top: 28px; }
	.pickers h2 { padding: 0 0 4px; }
	.for { margin-top: 6px; }
	.o { display: flex; width: 100%; border: 0; border-radius: 10px; background: var(--k); color: var(--w); font-size: 25px; line-height: 1.15; padding: 21px 20px; margin-top: 10px; text-align: left; cursor: pointer; text-decoration: none; }
	.o:active { transform: scale(0.99); }
	.qq { justify-content: space-between; gap: 10px; }
	.t { background: none; border: 0; font: inherit; color: inherit; min-height: 44px; padding: 0; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
	.card { background: var(--w); border-radius: 14px; overflow: hidden; margin-top: 14px; }
	.card img { display: block; width: 100%; height: clamp(150px, 26vh, 230px); object-fit: contain; padding: 12px 0; }
	.card p { padding: 14px 18px 16px; }
	h2.s { padding-top: 26px; font-size: 28px; }
	.q { font: 400 27px/1.2 'Black Han Sans', sans-serif; background: var(--w); border-radius: 4px 18px 18px 18px; padding: 18px; margin-top: 10px; }
	.g { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
	.g .o { justify-content: center; background: none; color: var(--k); border: 2px solid var(--k); font-size: 20px; padding: 20px 6px; text-align: center; }
	small { display: block; font-size: 13px; font-weight: 500; text-align: center; margin-top: 12px; }
	:focus-visible { outline: 4px solid #c6301f; outline-offset: 3px; }
</style>
