#!/usr/bin/env bash
# 이미지를 운영과 같은 제한(메모리 768 MiB, 루트 읽기 전용)으로 띄워 첫 화면·정적 파일·사진 변환을 확인한다.
# 사용법: deployment/homepage/smoke-test.sh <이미지> <40자리 커밋>
set -euo pipefail

image=$1
revision=$2
name=homepage-smoke-$$
cache=$name-cache
trap 'docker rm -f "$name" >/dev/null 2>&1 || true; docker volume rm "$cache" >/dev/null 2>&1 || true' EXIT

test "$(docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$image")" = "$revision"
test "$(docker image inspect -f '{{json .Config.Cmd}} {{.Config.WorkingDir}}' "$image")" = '["node","apps/homepage/server.js"] /app'

build_id=$(docker image inspect -f '{{index .Config.Labels "cotato.homepage.build-id"}}' "$image")
test -n "$build_id"

docker run -d --name "$name" --read-only --tmpfs /tmp --memory 768m --memory-swap 768m \
  -e NODE_OPTIONS=--max-old-space-size=192 -e MALLOC_ARENA_MAX=2 -e UV_THREADPOOL_SIZE=2 \
  -v "$cache:/app/apps/homepage/.next/cache/images" -p 127.0.0.1::3000 "$image" >/dev/null
base=http://$(docker port "$name" 3000/tcp | head -1)

if ! curl -fsS --retry 30 --retry-delay 1 --retry-all-errors --max-time 10 -o /dev/null "$base/" 2>/dev/null; then
  echo '첫 화면이 응답하지 않는다.' >&2
  docker logs --tail 50 "$name" >&2
  exit 1
fi
html=$(curl -fsS --max-time 10 "$base/")
grep -qF "$build_id" <<<"$html" || { echo '화면에 빌드 번호가 없다.' >&2; exit 1; }
asset=$(grep -oE '/_next/static/[^"\\]+\.css' <<<"$html" | head -1)
curl -fsS --max-time 10 -o /dev/null "$base$asset"
photo=$(docker exec "$name" sh -c 'cd apps/homepage/public && find . -name "*.webp" -size -500k | sort | head -1')
curl -fsS --max-time 30 -o /dev/null -G -H 'Accept: image/webp' "$base/_next/image" \
  --data-urlencode "url=/${photo#./}" -d w=640 -d q=75
docker exec "$name" sh -c 'test -n "$(ls -A apps/homepage/.next/cache/images)"' || { echo '사진 캐시를 쓰지 못한다.' >&2; exit 1; }
echo "확인 완료: $build_id"
