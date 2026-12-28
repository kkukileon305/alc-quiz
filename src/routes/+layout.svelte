<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import { OPERATOR, SITE } from '#lib/quiz.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell">
	<header class="top">
		<a class="brand" href={SITE} target="_blank" rel="noopener">ALC<span>skip</span></a>
		<span class="tag">ZERO DRINK TEST</span>
	</header>
	<main>
		{@render children()}
	</main>
	<footer class="foot">
		<p>무알코올·비알코올 음료는 만 19세 이상 구매할 수 있어요.</p>
		<p class="info">
			<span>운영자 {OPERATOR.name}</span>
			<span>연락처 <a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a></span>
			<a href="/privacy"><strong>개인정보처리방침</strong></a>
		</p>
		<p>© ALCskip</p>
	</footer>
</div>
