// 피드 요청의 일시 오류 재시도 (크롤러·검증 스크립트 공용)

export const RETRY_DELAYS_MS = [5000, 20000];

const TIMEOUT_CODES = new Set([
  "ECONNABORTED", // axios 시간 초과
  "ETIMEDOUT",
  "UND_ERR_CONNECT_TIMEOUT",
]);
const DISCONNECT_CODES = new Set(["ECONNRESET", "UND_ERR_SOCKET"]);

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// axios는 code, Node fetch는 cause.code에 원인을 남긴다.
const errorCode = (error) => error.code ?? error.cause?.code;

export function isTimeoutError(error) {
  return TIMEOUT_CODES.has(errorCode(error));
}

// 접근 차단(403·451), 없는 주소(404), XML 오류는 다시 요청해도 같으므로 재시도하지 않는다.
export function isTransientError(error) {
  const status = error.response?.status ?? error.status;
  if (Number.isInteger(status)) return status === 429 || status >= 500;
  return isTimeoutError(error) || DISCONNECT_CODES.has(errorCode(error));
}

// budget은 여러 피드가 공유하는 남은 재시도 횟수다. 소진하면 더 기다리지 않고 오류를 던진다.
export async function retryTransient(
  request,
  { sleep = defaultSleep, budget = { remaining: Infinity }, onRetry } = {},
) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      if (
        attempt >= RETRY_DELAYS_MS.length ||
        budget.remaining <= 0 ||
        !isTransientError(error)
      ) {
        throw error;
      }
      budget.remaining--;
      const delayMs = RETRY_DELAYS_MS[attempt];
      onRetry?.(
        `${error.message}, ${delayMs / 1000}초 후 재시도 (${attempt + 1}/${RETRY_DELAYS_MS.length})`,
      );
      await sleep(delayMs);
    }
  }
}
