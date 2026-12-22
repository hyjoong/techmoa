// 확인된 실행 환경과 오류(HTTP 상태·시간 초과)에만 적용한다. 매 실행마다 실제 요청은 계속한다.
export function getFeedAccessWarning(
  feedConfig,
  { httpStatus, timedOut = false },
  environment = process.env,
) {
  if (environment.GITHUB_ACTIONS !== "true") return null;
  if (feedConfig?.githubActionsBlockedStatuses?.includes(httpStatus)) {
    return `HTTP ${httpStatus}: 사이트에서 GitHub Actions의 접근을 차단해 이번 실행에서는 수집할 수 없습니다. 다음 실행에서 다시 확인합니다.`;
  }
  if (timedOut && feedConfig?.githubActionsTimeoutBlocked) {
    return "시간 초과: 이번에 배정된 GitHub Actions 서버에서 사이트에 접속하지 못해 수집할 수 없습니다. 다음 실행에서 다시 확인합니다.";
  }
  return null;
}
