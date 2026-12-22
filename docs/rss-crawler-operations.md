# RSS 수집 실행과 결과 확인

피드 등록은 `scripts/rss/feeds.js`의 `RSS_FEEDS`를 사용한다. 먼저 미리보기로 범위와 신규 후보를 확인한 뒤 같은 옵션으로 실제 저장을 실행한다.

## 미리보기

```bash
pnpm crawl-rss --help
pnpm crawl-rss --dry-run --feed "NHN Cloud" --max-per-feed 20
pnpm crawl-rss --dry-run --feed "인프랩" --feed "한글과컴퓨터" --since 2026-09-01
```

미리보기는 RSS와 기존 DB를 읽어 중복·규칙 필터를 확인한다. **AI 호출, 글 저장, 제외 기록 저장, 모든 알림을 실행하지 않는다.** 썸네일을 위한 추가 웹 페이지 요청도 건너뛴다. 표시되는 신규 후보는 AI의 비기술 글 판정 전 최대 예상 저장 건수다.

`--help`와 잘못된 옵션 검사는 환경 설정이나 수집 서비스를 불러오기 전에 끝난다. 실제 미리보기에는 기존 글과 대조할 Supabase 설정이 필요하다. 환경 변수 값은 출력하지 않는다.

## 실제 저장

```bash
pnpm crawl-rss --feed "NHN Cloud" --max-per-feed 20 --no-notifications
pnpm crawl-rss --since 2026-09-01 --max-per-feed 20 --max-ai-articles 120 --no-notifications
```

`--dry-run`을 빼면 운영 DB에 저장한다. 알림을 원하지 않으면 `--no-notifications`를 함께 지정한다. 옵션 없는 기존 명령은 전체 피드 수집과 알림을 유지한다.

| 옵션                  | 의미                                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `--dry-run`           | DB 읽기와 RSS 확인만 수행                                                                      |
| `--feed NAME`         | 등록된 정확한 블로그 이름. 여러 번 지정 가능                                                   |
| `--since DATE`        | 해당 시각 이상인 글만 처리. 날짜만 쓰면 한국시간 00시, 시각을 쓰면 시간대가 있는 ISO 형식 필요 |
| `--max-per-feed N`    | 피드별 신규 분류 후보 상한. 기존 중복과 규칙 제외 글은 상한을 소모하지 않음                    |
| `--max-ai-articles N` | 전체 실행의 AI 분류 대상 글 상한. 내부 HTTP 재시도 횟수와는 별도                               |
| `--no-notifications`  | 개별 푸시·배치 푸시·Discord 모두 끄기                                                          |
| `--output PATH`       | 결과 JSON 경로. 기본값은 `rss-crawl-results.json`                                              |

건수는 양의 정수여야 한다. 상한을 생략하면 해당 제한을 적용하지 않는다. 날짜·건수·이름이 잘못되면 수집을 시작하지 않는다. 선택 범위 안에서는 최신 글부터 검토하며, 한도를 넘는 후보는 `deferred`로 기록한다.

AI 분류는 기존 요청 간 지연을 유지한다. `--max-ai-articles`는 글별 분류 시도 수를 제한하며, 한 글의 Fireworks 재시도는 추가 HTTP 요청을 발생시킬 수 있다. 미리보기에서도 같은 상한으로 후보를 계획하되 실제 AI 분류 건수는 0이다.

## 외부 요청과 태그 오류 처리

RSS 요청은 본문까지 읽은 후 XML을 파싱한다. 리다이렉트·HTTP 오류·시간 초과에서는 응답을 취소하고 정리한다. RSS와 썸네일 요청은 각각 본문 읽기를 포함해 10초 제한이며 리다이렉트는 최대 5회다. 썸네일 웹 요청은 중복·규칙 제외·기간·건수 제한과 AI 비기술 판정을 통과한 신규 저장 후보에만 수행한다. 썸네일 요청 실패는 기존 RSS 이미지로 대체하거나 이미지 없이 저장한다.

RSS 요청이 5xx·429·시간 초과·연결 끊김으로 실패하면 5초, 20초 뒤에 최대 두 번 재시도한다(`scripts/rss/retry.js`, 수집과 검증 공용). 403·404·451과 XML 오류는 재시도하지 않는다. 수집 한 번의 재시도는 모든 피드를 합쳐 20회까지이며, 소진한 뒤의 실패는 바로 기록한다. 썸네일 요청은 재시도하지 않는다.

Fireworks 기본 모델은 `accounts/fireworks/models/glm-5p3-flash`다. 로컬 `FIREWORKS_MODEL` 또는 GitHub Repository variable `FIREWORKS_MODEL`로 재정의할 수 있다. 2026-11-28에 [모델 페이지](https://fireworks.ai/models/fireworks/glm-5p3-flash)에서 `Serverless: Supported`·함수 호출 지원·1,040k 컨텍스트를, [공식 quickstart](https://docs.fireworks.ai/getting-started/quickstart)의 JSON 스키마 예제에서 이 모델을 확인했다.

모델은 **서버리스로 제공되는 것만** 골라야 한다. 이전 기본값 `accounts/fireworks/models/gpt-oss-120b`는 서버리스 제공이 중단되어(같은 모델 페이지 `Serverless: Not Supported`, 온디맨드 배포 전용) 2026-11-22부터 태그 요청이 모두 `status=404 NOT_FOUND "Model not found, inaccessible, and/or not deployed"`로 실패했다. 모델 목록 API는 서버리스 미지원 모델도 계속 나열하므로 목록 존재 여부는 추론 가능 여부의 근거가 되지 않는다. 모델 페이지의 Serverless 지원 표시와 실제 추론 성공을 함께 확인한다.

AI 요청은 본문 읽기까지 30초로 제한한다. JSON 스키마와 허용 태그 목록을 공유하고, 정상 완료된 문자열 배열만 사용한다. 빈 본문·잘린 응답·잘못된 JSON은 오류로 기록하며 비기술 글로 제외하지 않는다. 정상 JSON `[]`만 비기술 판정으로 인정한다.

기본 실행은 AI 오류에도 기존 글 저장 정책을 유지한다. 저장된 글에 기본 카테고리 태그만 있거나 태그가 비어 있을 수 있으며 보고서에는 AI 오류와 실제 저장 건수를 함께 남긴다. 해당 글은 다음 수집에서 중복으로 처리되므로 태그 복구는 별도 백필이 필요하다. `scripts/backfill-tags.js`는 미리보기에서도 AI를 호출하므로 일반 RSS 미리보기와 구분한다.

배치 푸시의 Android 메시지 우선순위는 `normal`이다. 실행이 끝나면 해당 실행에서 사용한 Firebase 연결을 정리한다. Discord 요청과 응답 본문에는 15초 제한을 적용한다. 알림을 끄거나 미리보기일 때는 알림 모듈을 초기화하지 않는다.

우아한형제들 공식 `/feed/`는 로컬에서 200이지만 GitHub 호스팅 러너에서는 403을 반환한다. 등록 주소는 공식 `/feed/`를 유지한다. `GITHUB_ACTIONS=true`에서 이 피드의 확인된 HTTP 403만 `blocked`(수집 불가)로 기록한다. 피드 성공 여부는 `false`이며, 상태 코드·실패한 최종 주소·사유는 `blockedReason`과 전체 `blockedFeeds`에 남긴다. 다른 HTTP 오류에도 `httpStatus`와 최종 `url`을 기록한다.

2026-10-11 조사에서 확인한 사항:

- 최근 정기 실행 [38099026597](https://github.com/hyjoong/techmoa/actions/runs/38099026597), [38064306547](https://github.com/hyjoong/techmoa/actions/runs/38064306547)은 모두 48개 중 우아한형제들만 403이었다. 나머지 피드는 처리됐고 각각 새 글 2건, 3건을 저장했다.
- [접근 비교](https://github.com/hyjoong/techmoa/actions/runs/38123365604)에서 Ubuntu와 macOS 모두 Node fetch, curl HTTP/2, User-Agent 변경으로 복구되지 않았다. RSS의 `/feed/`, `/?feed=rss2`, `/feed/atom/`와 공개 WordPress REST 경로도 모두 403이었다.
- [응답 본문 확인](https://github.com/hyjoong/techmoa/actions/runs/38123458539) 결과 사이트의 “보안 위배 접근 제한” 페이지였다. 사이트가 적용한 정확한 IP·지역 차단 규칙은 확인할 수 없다.
- 동일 코드로 한국 로컬에서 실행한 `--dry-run --max-ai-articles 120 --no-notifications`는 전체 48개 피드, 2,786개 글을 오류 없이 파싱했다. 우아한형제들 신규 후보는 10개였다. DB 쓰기·AI·알림은 실행하지 않았다.

URL이나 요청 헤더만 바꾸는 것으로 해결되지 않아 실제 수집 복구에는 사이트 측 접근 허용 또는 공식 RSS를 읽을 수 있는 실행 환경이 필요하다. 현재 운영은 이 피드의 수집 불가를 표시하면서 나머지 피드를 계속 처리한다. 매번 실제 요청을 보내므로 접근이 복구되면 자동으로 정상 수집한다. 모니터링도 모든 피드를 검사하며 GitHub Actions라는 이유로 우아한형제들을 제외하지 않는다.

다른 피드의 403, 우아한형제들의 503·시간 초과·XML 오류, 로컬에서 발생한 403은 기존처럼 실패한다. 알려진 접근 차단이 다른 수집·저장·알림 실패를 가리지 않는다.
일시 오류는 총 세 번 요청해도 실패하면 성공으로 간주하지 않고 종료 코드 1을 반환한다.

## 결과 파일과 종료 코드

시작·피드 완료·최종 결과를 JSON으로 저장한다. 같은 디렉터리의 임시 파일을 교체하는 방식으로 저장하며, 환경 설정 값은 로그와 보고서에서 가린다. 결과 파일에는 글 원문과 저장된 글 전체를 넣지 않는다.

- `schemaVersion: 1`: 결과 형식 버전
- `status`: `running`, `success`, `partial_success`, `blocked`, `partial_failure`, `failed`
- `feedResults`: 피드별 성공 여부·처리/저장/중복/제외/보류 건수·시작/종료 시각·소요 시간·오류 단계와 메시지
- `blockedFeeds`: 확인된 접근 차단으로 수집하지 못한 피드와 HTTP 상태·실패 주소·사유
- `totalCandidates`: 제한을 적용한 신규 분류 후보
- `totalDeferred`: 한도로 다음 실행에 남긴 후보
- `totalSkippedByDate`: 지정 시각보다 오래된 글
- `totalAiArticles`: 실제 AI 분류를 시도한 글 수
- `warnings`: 제외 기록 테이블 부재처럼 수집을 계속하면서 남긴 경고

새 글이 0개인 정상 피드, 수집 불가 피드, 파싱·분류·저장에 실패한 피드를 구분한다. 일반 실행은 실패한 피드를 기록하고 다음 피드를 계속 처리한다. 최종 결과에 실패가 있으면 종료 코드 1을 반환하며, 이미 성공한 피드의 저장 결과를 함께 남긴다. 옵션 오류는 종료 코드 2, 정상 완료는 0이다. 제한에 도달한 것은 실패가 아니며 보류 건수로 확인한다.

확인된 접근 차단 외에 실패가 없고 한 개 이상의 피드가 성공하면 `partial_success`와 종료 코드 0을 반환한다. 실행 요약에는 “완료 (일부 피드 수집 불가)”와 해당 피드의 차단 사유를 표시한다. 선택한 피드가 모두 차단되면 `blocked`와 종료 코드 1이다. 검증·모니터링에서도 차단된 피드는 `valid: false`, `blocked: true`로 남고, 전체가 차단되거나 다른 실패가 있으면 실패 종료한다.

결과가 `running`에 머물면 실행이 아직 진행 중이거나 최종 기록 전에 중단된 상태다. 완료된 피드까지만 확정해서 판단한다. 강제 종료 시 진행 중인 피드의 AI 작업을 자동 재개하는 기능은 제공하지 않는다.

## GitHub Actions

기존 정기 실행 시각은 유지한다. 정기·푸시 실행은 `--max-ai-articles 120`을 적용하며 알림 동작은 유지한다. 한도로 남은 후보는 다음 실행에서 기존 DB와 다시 대조한다.

수동 실행은 미리보기와 알림 끄기가 기본값이다. 화면에서 블로그 이름·시작 날짜·피드별 상한·전체 AI 분류 상한을 지정할 수 있다. 실제 저장이 필요할 때만 미리보기를 해제한다.

성공·실패 모두 실행 요약과 `rss-crawl-results` 아티팩트를 남긴다. 커밋 댓글 대신 해당 실행의 Summary에서 확인한다. 초기 단계가 실패해 결과 파일이 없으면 성공 0건으로 표시하지 않고 결과 확인 불가로 안내한다.

차단 피드의 실제 수집 복구는 수동 RSS 수집을 `dry_run=true`, `feed=우아한형제들`로 실행해 `success`와 처리 건수를 확인한다. 전체 실행이 `partial_success`인 것만으로 해당 피드까지 복구됐다고 판단하지 않는다.

## 제외 기록 테이블

`scripts/sql/excluded_articles.sql`은 수동 적용 SQL이다. 자동 마이그레이션이나 수집 옵션으로 테이블을 생성하지 않는다. 테이블이 없으면 보고서의 경고를 확인하고 Supabase SQL Editor에서 준비된 SQL을 적용한다.
