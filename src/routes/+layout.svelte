<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import { SITE } from '#lib/quiz.ts';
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
	<footer class="foot">무알코올·비알코올 음료는 만 19세 이상 구매할 수 있어요. · © ALCskip</footer>
</div>
