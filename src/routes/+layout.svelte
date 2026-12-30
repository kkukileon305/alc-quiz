<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import { OPERATOR, QUIZ_ORIGIN } from '#lib/site.ts';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// 대표 주소: UTM 같은 쿼리를 뺀 경로만 써서, 같은 페이지가 여러 주소로 잡히지 않게 해요.
	const canonical = $derived(QUIZ_ORIGIN + page.url.pathname);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="canonical" href={canonical} />
	<meta property="og:site_name" content="ALCskip" />
	<meta property="og:locale" content="ko_KR" />
	<meta property="og:url" content={canonical} />
</svelte:head>

{@render children()}

<footer class="foot">
	<p class="info">
		<span>운영자 {OPERATOR.name}</span>
		<span>연락처 <a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a></span>
		<a href="/privacy"><strong>개인정보처리방침</strong></a>
	</p>
	<p>© ALCskip</p>
</footer>
