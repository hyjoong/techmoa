import assert from "node:assert/strict";
import { test } from "node:test";
import {
  RETRY_DELAYS_MS,
  isTimeoutError,
  isTransientError,
  retryTransient,
} from "../scripts/rss/retry.js";

const httpError = (status) =>
  Object.assign(new Error(`HTTP ${status}`), { status });

test("일시 오류만 재시도 대상으로 분류한다", () => {
  for (const status of [429, 500, 502, 503, 504]) {
    assert.equal(isTransientError(httpError(status)), true, String(status));
    assert.equal(isTransientError({ response: { status } }), true);
  }
  for (const status of [400, 403, 404, 451]) {
    assert.equal(isTransientError(httpError(status)), false, String(status));
    assert.equal(isTransientError({ response: { status } }), false);
  }
  // axios는 code, Node fetch는 cause.code에 원인을 남긴다.
  assert.equal(isTransientError({ code: "ECONNABORTED" }), true);
  assert.equal(isTransientError({ cause: { code: "ECONNRESET" } }), true);
  assert.equal(isTransientError({ cause: { code: "ENOTFOUND" } }), false);
  assert.equal(isTransientError({ cause: { code: "ECONNREFUSED" } }), false);
  assert.equal(isTransientError(new Error("XML 파싱 실패")), false);
});

test("시간 초과를 응답 오류나 연결 끊김과 구분한다", () => {
  assert.equal(isTimeoutError({ code: "ETIMEDOUT" }), true);
  assert.equal(isTimeoutError({ code: "ECONNABORTED" }), true);
  assert.equal(
    isTimeoutError({ cause: { code: "UND_ERR_CONNECT_TIMEOUT" } }),
    true,
  );
  assert.equal(isTimeoutError(httpError(504)), false);
  assert.equal(isTimeoutError({ cause: { code: "ECONNRESET" } }), false);
});

test("재시도 중 성공하면 결과를 반환하고 더 요청하지 않는다", async () => {
  const delays = [];
  const messages = [];
  let requests = 0;
  const result = await retryTransient(
    async () => {
      requests++;
      if (requests === 1) throw httpError(503);
      return "ok";
    },
    {
      sleep: async (ms) => delays.push(ms),
      onRetry: (message) => messages.push(message),
    },
  );
  assert.equal(result, "ok");
  assert.equal(requests, 2);
  assert.deepEqual(delays, [RETRY_DELAYS_MS[0]]);
  assert.deepEqual(messages, ["HTTP 503, 5초 후 재시도 (1/2)"]);
});

test("계속 실패하면 정해진 횟수만 재시도하고 마지막 오류를 던진다", async () => {
  const delays = [];
  let requests = 0;
  await assert.rejects(
    retryTransient(
      async () => {
        requests++;
        throw httpError(500 + requests);
      },
      { sleep: async (ms) => delays.push(ms) },
    ),
    { status: 503 },
  );
  assert.equal(requests, 3);
  assert.deepEqual(delays, RETRY_DELAYS_MS);
});
