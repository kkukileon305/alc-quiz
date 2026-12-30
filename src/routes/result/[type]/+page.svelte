<script lang="ts">
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';
	import { buyUrl, SITE } from '#lib/quiz.ts';
	import { track } from '#lib/track.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const r = $derived(data.result);

	/** 테스트를 끝내고 온 사람인지, 공유 링크로 들어온 사람인지 */
	let fromQuiz = $state(false);
	let toast = $state('');

	onMount(() => {
		fromQuiz = (page.state as { fromQuiz?: boolean }).fromQuiz === true;
		track('result_view', { result_type: r.key, entry: fromQuiz ? 'quiz' : 'shared_link' });
	});

	function shareUrl(): string {
		const u = new URL(`/result/${r.key}`, page.url.origin);
		u.searchParams.set('utm_source', 'share');
		u.searchParams.set('utm_medium', 'social');
		u.searchParams.set('utm_campaign', 'taste_test');
		return u.toString();
	}

	async function share() {
		const url = shareUrl();
		const text = `나는 ${r.emoji} ${r.name}! 나에게 맞는 제로 드링크 찾기`;
		try {
			if (navigator.share) {
				await navigator.share({ title: text, url });
				track('share', { method: 'native', result_type: r.key });
				return;
			}
		} catch {
			return; // 사용자가 공유 창을 닫음
		}
		try {
			await navigator.clipboard.writeText(url);
			toast = '링크를 복사했어요';
			track('share', { method: 'copy_link', result_type: r.key });
		} catch {
			toast = url;
		}
		setTimeout(() => (toast = ''), 2400);
	}

	function clickBuy(id: string, name: string) {
		track('click_buy', { product_id: id, product_name: name, result_type: r.key });
	}
</script>

<svelte:head>
	<title>{r.emoji} {r.name} · 제로 드링크 테스트</title>
	<meta name="description" content="{r.line}. {r.desc}" />
	<meta property="og:title" content="나는 {r.emoji} {r.name}" />
	<meta property="og:description" content="{r.line} — 나에게 맞는 제로 드링크 찾기" />
	<meta property="og:type" content="website" />
	{#if data.picks[0]?.img}
		<meta property="og:image" content={data.picks[0].img} />
		<meta name="twitter:card" content="summary_large_image" />
	{:else}
		<meta name="twitter:card" content="summary" />
	{/if}
</svelte:head>

<section class="res" in:fly={{ y: 16, duration: 280 }}>
	<p class="eye">{fromQuiz ? '당신의 제로 드링크 유형은' : '친구의 제로 드링크 유형은'}</p>
	<div class="emoji" aria-hidden="true">{r.emoji}</div>
	<h1>{r.name}</h1>
	<p class="line">{r.line}</p>
	<p class="desc">{r.desc}</p>
	{#if data.zeroOnly}
		<p class="zero">운전·임신처럼 알코올을 피해야 하는 상황이라 <b>알코올 0.00%</b> 제품만 골랐어요.</p>
	{/if}

	{#if !fromQuiz}
		<a class="btn wine cta" href="/" onclick={() => track('quiz_from_share', { result_type: r.key })}>나도 테스트하기 →</a>
	{/if}

	<h2>이런 음료를 추천해요</h2>
	<ul class="picks">
		{#each data.picks as p (p.id)}
			<li>
				<div class="img">{#if p.img}<img src={p.img} alt={p.name} loading="lazy" />{/if}</div>
				<div class="info">
					<span class={["abv", { z: p.zero }]}>{p.abv}</span>
					<b>{p.name}</b>
					<span class="d">{p.desc}</span>
					{#if p.kcal}<span class="k">{p.kcal}</span>{/if}
				</div>
				<a class="buy" href={buyUrl(p.id, r.key)} target="_blank" rel="noopener" onclick={() => clickBuy(p.id, p.name)}>파는 곳 보기</a>
			</li>
		{/each}
	</ul>

	<div class="acts">
		<button class="btn" type="button" onclick={share}>결과 공유하기</button>
		<a class="btn ghost" href="/" onclick={() => track('quiz_restart', { result_type: r.key })}>다시 하기</a>
	</div>
	<a class="more" href="{SITE}/products/?utm_source=zero_quiz&utm_medium=referral&utm_campaign=taste_test&utm_content=all_products" target="_blank" rel="noopener" onclick={() => track('click_all_products', { result_type: r.key })}>제로 드링크 전체 보러 가기 ↗</a>
	{#if toast}<p class="toast" role="status">{toast}</p>{/if}
</section>

<style>
	.res { padding: 16px 0 8px; text-align: center; }
	.eye { margin: 0; font-size: 14px; color: var(--mut); }
	.emoji { font-size: 72px; line-height: 1; margin: 18px 0 10px; }
	h1 { margin: 0 0 8px; font-size: clamp(30px, 8vw, 40px); letter-spacing: -1.2px; font-weight: 800; color: var(--wine); }
	.line { margin: 0 0 16px; font-size: 17px; font-weight: 700; }
	.desc { margin: 0 auto 16px; max-width: 420px; font-size: 15px; line-height: 1.75; color: #55574a; }
	.zero { margin: 0 auto 20px; max-width: 420px; padding: 12px 14px; border-radius: 12px; background: #f3f4ec; font-size: 14px; line-height: 1.6; }
	.cta { margin: 8px 0 8px; }
	h2 { margin: 30px 0 14px; font-size: 18px; font-weight: 800; text-align: left; }
	.picks { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; text-align: left; }
	.picks li { display: grid; grid-template-columns: 76px 1fr; grid-template-rows: auto auto; gap: 10px 14px; padding: 14px; border: 1px solid var(--line); border-radius: 16px; background: var(--paper); }
	.img { grid-row: span 2; width: 76px; height: 92px; border-radius: 12px; background: var(--soft); overflow: hidden; display: flex; align-items: center; justify-content: center; }
	.img img { width: 100%; height: 100%; object-fit: contain; }
	.info { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.info b { font-size: 16px; }
	.abv { align-self: flex-start; font-size: 11px; padding: 2px 8px; border-radius: 99px; background: var(--soft); color: var(--mut); }
	.abv.z { background: var(--olive); color: #f5f0e4; }
	.d { font-size: 13px; color: var(--mut); }
	.k { font-size: 12px; font-weight: 700; color: var(--olive); }
	.buy { align-self: end; justify-self: start; padding: 9px 14px; border-radius: 10px; background: var(--wine); color: #fff; font-size: 14px; font-weight: 700; text-decoration: none; }
	.buy:hover { background: #63202f; }
	.acts { display: grid; gap: 10px; margin: 28px 0 0; }
	.more { display: inline-block; margin-top: 18px; font-size: 14px; color: var(--mut); }
	.toast { position: fixed; left: 50%; bottom: 28px; transform: translateX(-50%); margin: 0; padding: 12px 18px; border-radius: 12px; background: var(--olive); color: #f5f0e4; font-size: 14px; max-width: 90vw; word-break: break-all; }
</style>
