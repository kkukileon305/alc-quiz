<script lang="ts">
	/** ALCskip 로고: 잔 아이콘 + 손글씨 "ALCskip"(ALC에 노란 취소선). 어두운 배경용 색. */
	let { size = 'sm', stacked = false }: { size?: 'sm' | 'lg'; stacked?: boolean } = $props();
</script>

<span class={["logo", size, { stacked }]}>
	<svg class="glass" viewBox="0 0 100 100" aria-hidden="true">
		<path class="liquid" d="M24 57c9-6 17 3 27-1s16-5 25-3l-3.6 26H27.4z" />
		<path class="rim" d="M85.8 46 91 10 9 10l8.2 57M18.6 76 21 90h58l4-28" />
	</svg>
	<span class="word"><span class="alc">ALC</span>skip</span>
</span>

<style>
	.logo { display: inline-flex; align-items: center; gap: 0.3em; color: var(--iv); font: 700 28px/1 Gaegu, cursive; }
	.logo.lg { font-size: clamp(32px, 5.4svh, 46px); }
	.stacked { flex-direction: column; gap: 0.12em; }
	.glass { width: 1em; height: 1em; overflow: visible; }
	.stacked .glass { width: 1.6em; height: 1.6em; }
	.rim { fill: none; stroke: currentColor; stroke-width: 9; stroke-linecap: round; stroke-linejoin: round; }
	.liquid { fill: #f5c93a; }
	.word { letter-spacing: 0.02em; }
	.alc { position: relative; }
	.alc::after { content: ''; position: absolute; left: -0.12em; right: -0.08em; top: 52%; height: 0.08em; min-height: 2px; border-radius: 1em; background: #f5c93a; transform: rotate(-1.5deg); }
</style>
