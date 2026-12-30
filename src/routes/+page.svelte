<script lang="ts">
	import { goto } from '$app/navigation';
	import { fly } from 'svelte/transition';
	import { questions, scoreAnswers, SITE } from '#lib/quiz.ts';
	import { getUtm, sendResponse, sessionId, track } from '#lib/track.ts';
	import type { Answers } from '#lib/types.ts';

	let step = $state(-1); // -1: 시작 화면, 0~: 질문 번호
	let answers = $state<Answers>({});
	let startedAt = 0;
	let busy = $state(false);

	const total = questions.length;
	const current = $derived(step >= 0 ? questions[step] : null);
	const progress = $derived(step < 0 ? 0 : ((step + 1) / total) * 100);

	function start() {
		getUtm();
		startedAt = Date.now();
		step = 0;
		track('quiz_start');
	}

	function choose(value: string) {
		if (!current || busy) return;
		answers[current.key] = value;
		track('quiz_answer', { question: current.key, answer: value, step: step + 1 });
		next();
	}

	function skip() {
		if (!current) return;
		track('quiz_answer', { question: current.key, answer: 'skipped', step: step + 1 });
		next();
	}

	function back() {
		if (step > 0) step -= 1;
		else step = -1;
	}

	async function next() {
		if (step < total - 1) {
			step += 1;
			return;
		}
		busy = true;
		const { type, zeroOnly } = scoreAnswers(answers);
		const duration = Math.round((Date.now() - startedAt) / 1000);
		track('quiz_complete', { result_type: type, zero_only: zeroOnly, duration_sec: duration });
		sendResponse({
			session_id: sessionId(),
			type,
			zero_only: zeroOnly,
			answers: $state.snapshot(answers),
			utm: getUtm(),
			duration_sec: duration
		});
		await goto(`/result/${type}${zeroOnly ? '?z=1' : ''}`, { state: { fromQuiz: true } });
	}
</script>

<svelte:head>
	<title>나에게 맞는 제로 드링크 찾기 · ALCskip</title>
	<meta name="description" content="질문 6개, 30초면 끝. 내 취향에 맞는 무알콜·비알콜 음료를 추천해 드려요." />
	<meta property="og:title" content="나에게 맞는 제로 드링크 찾기" />
	<meta property="og:description" content="질문 6개, 30초면 끝. 내 취향 무알콜 음료를 찾아보세요." />
	<meta property="og:type" content="website" />
	<meta name="twitter:card" content="summary" />
</svelte:head>

{#if step < 0}
	<section class="intro" in:fly={{ y: 12, duration: 250 }}>
		<p class="eye">THE ZERO EDIT · TASTE TEST</p>
		<h1>나에게 맞는<br /><em>제로 드링크</em> 찾기</h1>
		<p class="lead">질문 {total}개, 30초면 끝나요.<br />취향에 맞는 무알콜·비알콜 음료와 파는 곳까지 알려 드릴게요.</p>
		<div class="glasses" aria-hidden="true">🍺 🍋 🍷 🫧</div>
		<button class="btn" type="button" onclick={start}>테스트 시작하기 →</button>
		<p class="note">응답은 이름이나 연락처 없이 익명 통계로만 쓰여요.</p>
		<a class="site" href={SITE} target="_blank" rel="noopener">ALCskip 사이트 둘러보기 ↗</a>
	</section>
{:else if current}
	<section class="quiz">
		<div class="bar" role="progressbar" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={total}>
			<span style="width:{progress}%"></span>
		</div>
		<div class="meta">
			<button class="back" type="button" onclick={back}>← 이전</button>
			<span>{step + 1} / {total}</span>
		</div>
		{#key step}
			<div class="card" in:fly={{ x: 24, duration: 220 }}>
				<h2>{current.q}</h2>
				{#if current.sub}<p class="sub">{current.sub}</p>{/if}
				<div class="opts">
					{#each current.options as o (o.v)}
						<button class={["opt", { on: answers[current.key] === o.v }]} type="button" disabled={busy} onclick={() => choose(o.v)}>
							{o.label}
						</button>
					{/each}
				</div>
				{#if current.optional}
					<button class="skip" type="button" disabled={busy} onclick={skip}>건너뛰고 결과 보기</button>
				{/if}
			</div>
		{/key}
	</section>
{/if}

<style>
	.intro { display: flex; flex-direction: column; justify-content: center; flex: 1; padding: 24px 0 8px; text-align: center; }
	.eye { margin: 0 0 14px; font-size: 11px; letter-spacing: 3px; color: var(--mut); }
	h1 { margin: 0 0 18px; font-size: clamp(34px, 9vw, 46px); line-height: 1.2; letter-spacing: -1.5px; font-weight: 800; }
	h1 em { font-style: normal; color: var(--wine); }
	.lead { margin: 0 0 28px; font-size: 16px; line-height: 1.7; color: #55574a; }
	.glasses { font-size: 40px; letter-spacing: 10px; margin: 0 0 32px; }
	.note { margin: 14px 0 0; font-size: 12px; color: var(--mut); }
	.site { margin-top: 22px; font-size: 14px; color: var(--mut); }

	.quiz { padding: 12px 0 8px; }
	.bar { height: 6px; border-radius: 99px; background: var(--soft); overflow: hidden; }
	.bar span { display: block; height: 100%; background: var(--wine); border-radius: 99px; transition: width 0.3s ease; }
	.meta { display: flex; justify-content: space-between; align-items: center; margin: 14px 0 26px; font-size: 14px; color: var(--mut); }
	.back { border: 0; background: none; padding: 4px 0; color: var(--mut); cursor: pointer; }
	.back:hover { color: var(--ink); }
	.card h2 { margin: 0 0 8px; font-size: clamp(24px, 6.4vw, 30px); line-height: 1.35; letter-spacing: -0.8px; font-weight: 800; }
	.sub { margin: 0 0 8px; font-size: 14px; color: var(--mut); }
	.opts { display: grid; gap: 10px; margin-top: 22px; }
	.opt { width: 100%; min-height: 58px; padding: 14px 20px; border: 1.5px solid var(--line); border-radius: 14px; background: var(--paper); text-align: left; font-size: 16px; font-weight: 500; cursor: pointer; transition: border-color 0.15s, background 0.15s; }
	.opt:hover { border-color: var(--ink); }
	.opt.on { border-color: var(--wine); background: #f7ebe9; color: var(--wine); font-weight: 700; }
	.opt:disabled { cursor: default; }
	.skip { display: block; margin: 18px auto 0; border: 0; background: none; color: var(--mut); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; font-size: 14px; }
</style>
