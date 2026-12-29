# 홈페이지 프론트 배포 도구

`www.cotato.kr`은 GCP 서버의 컨테이너로 운영합니다. 자동 배포를 설치하면 `main`에 머지한 버전이 서버에 반영됩니다. 자동 배포도 아래의 수동 배포 도구를 그대로 호출하므로 메모리·캐시 정책과 실패 복구가 똑같이 적용됩니다.

## 자동 배포

```text
main 머지 → CI 성공 → 이미지 빌드·실행 확인 → GHCR의 production 태그 갱신
                                                      ↑ 1분마다 확인
                                          서버 타이머 → 컨테이너 교체 → 실패하면 이전 버전 복구
```

- GitHub은 서버에 접속하지 않으며 서버 접속 키를 갖지 않습니다. 서버가 공개 이미지를 받아 갑니다.
- 배포할 때마다 잠깐 접속이 끊깁니다. 로컬 시험에서는 약 1초였고 서버에서는 더 길 수 있습니다. 이미지가 뜨지 않으면 이전 버전으로 돌아갈 때까지 약 90초 끊기므로, 올리기 전에 GitHub Actions에서 `smoke-test.sh`로 먼저 띄워 봅니다.
- 실패한 이미지는 다시 시도하지 않습니다. 사전 검사에서 거부된 경우(예: API 재시작 중)는 사이트를 건드리지 않고 1분 뒤 다시 시도합니다.
- 이전 버전 컨테이너는 1개만 남깁니다. 자동 배포가 만든 컨테이너와 이미지만 정리하고, 수동으로 배포한 것은 지우지 않습니다.
- 마지막 `Verify www.cotato.kr` 작업이 실제 사이트의 빌드 번호를 10분 동안 확인합니다. 빨간색은 실패 확정이 아니라 **배포 미확인**입니다. 이미지는 이미 게시되어 있으므로 서버의 API가 복구되면 나중에 배포될 수 있습니다. `journalctl`로 상태를 확인하고, 배포되면 안 되는 버전이면 타이머를 멈추거나 이전 버전으로 되돌립니다.
- 배포 관련 파일을 바꾼 PR에서는 `Homepage Deploy Check`가 이미지 빌드, 실행 확인, 단위 테스트를 미리 실행합니다. 이미지를 게시하지 않습니다.
- 빌드는 카카오 키가 비어 있는지만 검사합니다. 키를 등록하거나 바꾼 뒤에는 관리자 화면에서 장소 검색을 직접 확인합니다. 변수를 바꾼 뒤에는 마지막 `Deploy Homepage` 실행의 `Re-run all jobs`로 다시 빌드합니다.

### 처음 한 번만 하는 설정

1. GitHub 저장소의 Settings → Secrets and variables → Actions → Variables에 `HOMEPAGE_KAKAO_MAP_JS_KEY`를 추가합니다. 관리자 화면의 장소 검색에 쓰는 카카오 JavaScript 키입니다. 없으면 빌드가 실패합니다.
2. 워크플로우가 이미지를 처음 올린 뒤, GitHub 조직의 Packages → `cotato-homepage-frontend` → Package settings에서 공개(Public)로 바꿉니다.
3. 서버에서 수동 배포 도구가 이미 설치돼 있는지 확인하고, 이 저장소의 `main`을 받은 폴더에서 실행합니다.

```bash
sudo install -m 755 deployment/homepage/auto_deploy.py /usr/local/libexec/cotato-homepage-auto-deploy.py
sudo install -m 644 deployment/homepage/systemd/cotato-homepage-auto-deploy.* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now cotato-homepage-auto-deploy.timer
```

이 폴더의 스크립트를 고쳐도 서버에는 자동으로 반영되지 않습니다. 고친 뒤 위 명령을 다시 실행합니다.

### 운영

| 할 일              | 방법                                                                                |
| ------------------ | ----------------------------------------------------------------------------------- |
| 배포 기록 보기     | `journalctl -u cotato-homepage-auto-deploy --since today`                           |
| 이전 버전으로 복귀 | GitHub Actions의 `Deploy Homepage`를 직접 실행하고 되돌릴 커밋 40자리를 입력합니다. |
| 자동 배포 멈추기   | `sudo systemctl disable --now cotato-homepage-auto-deploy.timer`                    |
| 수동으로 배포하기  | 타이머를 먼저 멈춥니다. 켜 두면 1분 안에 `production` 버전으로 다시 바뀝니다.       |
| 실패한 버전 재시도 | 원인을 고친 뒤 `/var/lib/cotato/homepage-auto-deploy/failed-image`를 삭제합니다.    |

## 수동 배포 도구

새 프론트 컨테이너에도 메모리·이미지 캐시 설정을 적용하고, 상태 확인 실패 시 이전 프론트로 복구하기 위한 수동 배포 도구입니다.

## 파일 구성

| 파일                          | 용도                                                           |
| ----------------------------- | -------------------------------------------------------------- |
| `homepage_frontend_deploy.py` | 정책 검사, 후보 생성, 프론트 교체와 실패 복구를 처리합니다.    |
| `runtime.example.json`        | 비밀값 없는 메모리·캐시 정책 예시입니다. 실행 로그가 아닙니다. |
| `cache-clean.py`, `systemd/`  | 생성한 이미지 캐시의 만료·용량 정리를 처리합니다.              |
| `Dockerfile`, `smoke-test.sh` | 운영 이미지를 만들고, 운영과 같은 제한으로 띄워 확인합니다.    |
| `auto_deploy.py`              | 서버에서 새 이미지를 확인해 배포 도구를 호출합니다.            |
| `tests/`                      | 운영과 분리된 정책·캐시·로컬 Docker 검증 코드입니다.           |

## 설치 전제

Linux AMD64, Docker, Python 3.9 이상, systemd를 사용합니다. 기존 홈페이지 프론트가 `/app`에서 `node apps/homepage/server.js`로 실행 중이어야 하며, 호스트 프론트 포트는 `13701`, API 상태 확인 포트는 `13702`입니다.

검토한 운영 작업에서 다음 위치에 파일을 설치합니다. 기존 운영 정책은 예시로 덮어쓰지 않습니다.

| 저장소 파일                   | 설치 위치                                                                                                                          |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `homepage_frontend_deploy.py` | `/usr/local/libexec/cotato-homepage-frontend-deploy.py`에 설치하고 `/usr/local/sbin/cotato-homepage-frontend-deploy`로 연결합니다. |
| `cache-clean.py`              | `/usr/local/libexec/cotato-homepage-image-cache-clean.py`에 설치합니다.                                                            |
| `runtime.example.json`        | `/etc/cotato/homepage-frontend-runtime.json`의 필수값을 준비할 때 참고합니다.                                                      |
| `systemd/`의 두 파일          | `/etc/systemd/system/`에 설치하고 정리 타이머를 활성화·자동 시작으로 설정합니다.                                                   |

캐시 경로는 `/var/lib/cotato/homepage-image-cache-v108`이며 앱 UID/GID `1000:1000`이 쓸 수 있어야 합니다. 새 전용 경로를 만들 때만 `.managed-generated-cache-v1`에 `cotato-generated-image-cache-20261114-v1`을 기록하고 관리자가 소유한 읽기 전용 표식으로 둡니다. 이미 경로가 있는데 표식이 없거나 다르면 기존 데이터를 관리 대상으로 편입하지 않고 중단합니다.

## 배포

새 이미지는 VM에 미리 적재하고 40자리 `org.opencontainers.image.revision` 라벨을 포함해야 합니다. 이 도구는 이미지 빌드·전송·다운로드를 수행하지 않습니다.

```bash
sudo cotato-homepage-frontend-deploy --image sha256:<64자리_ID> --release <릴리즈명> --check
sudo cotato-homepage-frontend-deploy --image sha256:<64자리_ID> --release <릴리즈명> --verify-candidate
sudo cotato-homepage-frontend-deploy --image sha256:<64자리_ID> --release <릴리즈명> --apply
```

- 생략 또는 `--check`: 정책·이미지·캐시·타이머·기존 서비스 상태만 확인합니다.
- `--verify-candidate`: 앱 사용자로 캐시 쓰기·삭제를 시험한 뒤 후보의 Docker 설정을 검사하고 제거합니다. 후보 앱은 시작하지 않습니다.
- `--apply`: 같은 사전 검사를 통과한 뒤 프론트를 교체합니다. 실패하면 Docker 실제 상태를 조회해 이전 이름·재시작 정책·실행 상태와 응답을 복원합니다. 짧은 접속 중단이 있을 수 있습니다. 복구를 확인하지 못하면 두 컨테이너를 보존하고 관리자 확인을 요구합니다.

새 이미지의 기본 환경변수에 기존 운영값을 덮어쓰고 메모리 정책을 적용하므로 기존 인증 환경·명령·포트·보안 설정을 계승합니다. 비밀값을 로그나 별도 `.env`에 저장하지 않습니다. 캐시 검사는 네트워크 없이 앱 UID/GID `1000:1000`으로 실행하는 일회성 Node 컨테이너이며 인증 환경을 복사하거나 앱을 시작하지 않습니다. 시험 파일과 컨테이너만 정리합니다. 정상 교체 후 이전 프론트는 중지 상태로 보존합니다. 백엔드·DB·출석·점수 명령과 이미지·볼륨 일괄 삭제는 수행하지 않습니다.

## 유지하는 설정

| 항목                                      | 값                                                                                                                       |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 메모리 / 메모리+swap 합계                 | 각각 768 MiB이며 추가 swap은 0 MiB입니다.                                                                                |
| V8 old-space                              | 192 MiB입니다.                                                                                                           |
| `MALLOC_ARENA_MAX` / `UV_THREADPOOL_SIZE` | 각각 2입니다. 전체 HTTP 동시 요청 수를 2개로 제한하는 설정은 아닙니다.                                                   |
| 캐시 마운트                               | 루트 읽기 전용을 유지하고 `.next/cache/images`를 기존 디스크에 쓰기 가능하게 연결합니다.                                 |
| 캐시 정리                                 | 1분 간격으로 실행하며 512 MiB 초과 또는 디스크 여유 2 GiB 미만이면 오래된 캐시부터 384 MiB·여유 2 GiB를 목표로 줄입니다. |

512 MiB는 강제 할당량이 아닌 주기적 정리 기준입니다. 최근 60초 내 변경 항목은 보호하며, 관리 표식·예상한 파일명을 검사하고 심볼릭 링크를 제외합니다. 스캔 전후와 삭제 직전에 디렉터리 세대를 대조합니다. 갱신 중 사라지거나 재생성된 항목은 건너뛰고 다음 항목을 처리하며, 권한·디스크 오류는 실패로 남깁니다. 독립적인 앱 쓰기와의 완전한 배타 처리는 아니며 크기는 스캔 시점 추정값입니다. GCS 원본 이미지는 정리 경로에 없습니다.

## 로컬 검증

```bash
python3 -m unittest discover -s deployment/homepage/tests -p 'test_*.py' -v
python3 deployment/homepage/tests/docker_deployment.py --base-image <적재한_로컬_호환_이미지> --run-id <새_실행_ID> --output-dir <저장소_밖_결과_경로>
```

첫 검사는 Python 표준 라이브러리와 합성 파일·Docker 응답만 사용합니다. 두 번째 검사는 로컬 Unix 소켓 Docker와 사전 적재 이미지를 사용하며 원격 Docker 주소를 거부합니다. 실제 Docker 교체·복구, 캐시 권한 거부, 정지 후 응답 유실을 시험하되 백엔드 상태는 대체값입니다. 두 이미지는 앱 파일이 같고 합성 기본 환경변수·리비전 라벨만 다릅니다.

Docker 검증 결과 JSON·JSONL은 `--output-dir`로 저장소 밖 위치를 지정해 보관합니다. 생략 시 Git에서 제외한 `.test-results/`를 사용하며 기존 실행 ID를 덮어쓰지 않습니다. 결과 로그는 커밋하지 않고 PR 본문에는 요약만 남깁니다.

이 진입점을 사용한 GCP 배포에 적용되는 설정이며 Vercel 배포와는 관계없습니다. 새 VM이나 다른 앱 실행 구조로 옮길 때는 운영 도구·정책·캐시 경로·타이머를 함께 검토해야 합니다.

## 홈 사진 캐시 준비 (선택 사항)

새 버전의 정상 응답을 확인한 뒤, 저장소 루트에서 **Node.js 22.18 이상**으로 실행합니다. 아래 주소는 로컬 프론트와 API를 사용하는 예시입니다. 다른 컴퓨터에서는 해당 환경의 HTTPS 주소를 입력합니다.

```bash
node deployment/homepage/warm-images.mjs http://127.0.0.1:13701 http://127.0.0.1:13702
```

공개 설정 목록을 1회 조회하고 파트 사진 4장의 대표 PC·모바일 폭을 차례대로 요청합니다. WebP 품질 75 기준으로 총 8개입니다. 일정 사진은 서버 변환을 거치지 않으므로 준비하지 않습니다. 준비 비용이 발생하므로 캐시가 비었을 때 사용합니다. 사용자 기기나 형식에 따라 목록에 없는 크기는 접속 시 변환합니다.

- 기본 사진은 공개 경로, 저장 사진은 공개 GCS 주소를 사용합니다. 관리자 인증이나 업로드가 필요하지 않습니다.
- 일부 변환이 실패해도 다른 사진을 계속 처리하며 종료 코드는 1입니다. 저장·배포를 취소하지 않습니다. 원인을 확인한 다음 같은 명령을 다시 실행할 수 있습니다.
- 관리자 화면에서 새 파트 사진을 저장하면 해당 사진만 백그라운드에서 준비합니다. 브라우저가 닫히거나 요청이 실패하면 다음 사용자 요청 시 변환합니다. 자동 배포는 이 도구를 실행하지 않습니다.
