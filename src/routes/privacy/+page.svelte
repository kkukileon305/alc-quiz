<script lang="ts">
	import { OPERATOR } from '#lib/site.ts';

	const UPDATED = '2026년 12월 28일';
</script>

<svelte:head>
	<title>개인정보처리방침 · ALCskip</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<article class="doc">
	<h1>개인정보처리방침</h1>
	<p class="lead">
		ALCskip 논알콜 취향 테스트 페이지(이하 '서비스')는 이용자의 개인정보를 소중히 다루며, 「개인정보 보호법」에 따라 아래와 같이 개인정보처리방침을 안내합니다.
	</p>

	<h2>1. 수집하는 항목</h2>
	<p>서비스는 이름, 이메일, 전화번호처럼 개인을 직접 알아볼 수 있는 정보를 받지 않습니다. 다음 정보만 수집합니다.</p>
	<ul>
		<li><b>선택 기록:</b> 고른 자리·맛·안주와 추천받은 음료</li>
		<li><b>이용 정보:</b> 선택 시각, 소요 시간, 기기 종류(모바일·PC), 방문 경로(UTM 매개변수)</li>
		<li><b>임의 식별값:</b> 같은 방문 안의 선택을 묶기 위해 브라우저에 임시로 만드는 무작위 값(브라우저를 닫으면 삭제)</li>
		<li><b>Google 애널리틱스:</b> 쿠키를 이용한 방문·이용 기록(페이지 조회, 버튼 클릭 등)</li>
	</ul>

	<h2>2. 수집 목적</h2>
	<ul>
		<li>자리·맛·안주에 맞는 음료 추천 제공</li>
		<li>선택 경향 분석과 서비스 개선, 마케팅 효과 측정(통계 형태로만 이용)</li>
	</ul>

	<h2>3. 보관 기간과 파기</h2>
	<p>수집한 정보는 수집일로부터 1년 동안 보관하며, 기간이 지나거나 서비스 운영이 끝나면 지체 없이 삭제합니다.</p>

	<h2>4. 처리 위탁 및 국외 이전</h2>
	<p>서비스 운영을 위해 아래 해외 서비스를 이용하며, 정보는 각 회사의 서버(국외)에 저장될 수 있습니다.</p>
	<ul>
		<li><b>Vercel Inc.</b> (미국): 웹사이트 호스팅</li>
		<li><b>Neon (Databricks)</b> (미국): 선택 기록 저장 데이터베이스</li>
		<li><b>Google LLC</b> (미국): Google 애널리틱스 이용 통계</li>
	</ul>
	<p>수집한 정보를 위 목적 외로 이용하거나 제3자에게 판매·제공하지 않습니다.</p>

	<h2>5. 쿠키 사용과 거부 방법</h2>
	<p>
		Google 애널리틱스는 이용 통계를 위해 쿠키를 사용합니다. 브라우저 설정에서 쿠키를 차단하거나,
		<a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">Google 애널리틱스 차단 부가기능</a>을
		설치하면 수집을 거부할 수 있습니다. 쿠키를 거부해도 서비스는 그대로 이용할 수 있습니다.
	</p>

	<h2>6. 이용자의 권리</h2>
	<p>이용자는 언제든지 자신의 정보에 대한 열람, 정정, 삭제, 처리 정지를 요청할 수 있으며, 아래 연락처로 요청하면 지체 없이 처리합니다.</p>

	<h2>7. 개인정보 보호책임자</h2>
	<ul>
		<li>성명: {OPERATOR.name}</li>
		<li>이메일: <a href="mailto:{OPERATOR.email}">{OPERATOR.email}</a></li>
	</ul>

	<h2>8. 방침 변경</h2>
	<p>이 방침이 바뀌면 이 페이지를 통해 알립니다.</p>
	<p class="date">시행일: {UPDATED}</p>

	<a class="btn ghost back" href="/">처음으로 돌아가기</a>
</article>

<style>
	.doc { max-width: 560px; margin: 0 auto; padding: 24px 20px; font-weight: 500; font-size: 14px; line-height: 1.75; }
	h1 { font-size: 24px; margin: 8px 0 12px; letter-spacing: -0.5px; }
	h2 { font-size: 16px; margin: 28px 0 6px; }
	.lead { color: var(--mut); }
	p { margin: 6px 0; }
	ul { margin: 6px 0; padding-left: 20px; }
	li { margin: 3px 0; }
	a { color: var(--wine); }
	.date { margin-top: 24px; color: var(--mut); font-size: 13px; }
	.back { margin-top: 28px; }
</style>
