<script lang="ts">
	/** ALCskip 로고 (원본 로고 이미지를 어두운 배경용 색으로 바꾼 파일, mycafe 미디어 라이브러리에 있음) */
	import { SITE } from '#lib/site.ts';
	let { stacked = false }: { stacked?: boolean } = $props();
	const BASE = `${SITE}/wp-content/uploads/2026/12`;
</script>

{#if stacked}
	<img class="stacked" src="{BASE}/alcskip-logo-stacked-dark.png" alt="ALCskip" width="439" height="300" />
{:else}
	<span class="row">
		<img class="cup" src="{BASE}/alcskip-logo-cup-dark.png" alt="" width="133" height="120" />
		<img class="word" src="{BASE}/alcskip-logo-word-dark.png" alt="ALCskip" width="373" height="96" />
	</span>
{/if}

<style>
	img { display: block; width: auto; }
	.stacked { height: clamp(104px, 17svh, 150px); }
	.row { display: inline-flex; align-items: center; gap: 8px; }
	.cup { height: 30px; }
	.word { height: 24px; }
</style>
