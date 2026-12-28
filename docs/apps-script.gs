/**
 * ALCskip 제로 드링크 테스트 — 응답 기록용 Google Apps Script
 *
 * 1) 새 구글 시트를 만들고 [확장 프로그램 → Apps Script]를 열어 이 코드를 붙여 넣어요.
 * 2) 아래 SECRET 을 아무 긴 문자열로 바꿔요. (Vercel 환경변수 SHEET_SECRET 과 똑같이)
 * 3) [배포 → 새 배포 → 웹 앱], 실행 사용자: 나, 액세스: 모든 사용자 → 배포
 * 4) 나온 웹 앱 URL 을 Vercel 환경변수 SHEET_WEBHOOK_URL 에 넣어요.
 */
const SECRET = 'CHANGE_ME_TO_A_LONG_RANDOM_STRING';
const SHEET_NAME = 'responses';
const COLUMNS = [
  'submitted_at', 'session_id', 'result_type', 'zero_only',
  'moment', 'taste', 'reason', 'channel', 'aware', 'age',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term',
  'duration_sec', 'device'
];

function doPost(e) {
  const body = JSON.parse(e.postData.contents || '{}');
  if (body.secret !== SECRET) return ContentService.createTextOutput('forbidden');
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
  const row = body.row || {};
  sheet.appendRow(COLUMNS.map(function (k) { return row[k] === undefined ? '' : row[k]; }));
  return ContentService.createTextOutput('ok');
}
