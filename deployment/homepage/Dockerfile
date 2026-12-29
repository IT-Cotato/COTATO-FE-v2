# 홈페이지 프론트 운영 이미지. 저장소 루트를 빌드 컨텍스트로 사용한다.
#   docker build -f deployment/homepage/Dockerfile --build-arg REVISION=<커밋> --build-arg BUILD_ID=<커밋>-<빌드 번호> ... .
# 배포 도구(homepage_frontend_deploy.py)의 조건에 맞춰 /app 에서 node apps/homepage/server.js 를 실행한다.
FROM node:22-bookworm-slim AS build
WORKDIR /repo
RUN npm install -g pnpm@9.0.0
COPY . .
RUN pnpm install --frozen-lockfile

# NEXT_PUBLIC_* 값은 빌드할 때 브라우저 코드에 들어가는 공개 값이다. 비밀값은 여기에 넣지 않는다.
ARG REVISION
# 같은 커밋도 환경변수를 바꿔 다시 빌드할 수 있으므로 빌드마다 다른 값을 넣는다.
ARG BUILD_ID
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_KAKAO_MAP_JS_KEY
ARG NEXT_PUBLIC_S3_HOSTNAME=
ARG NEXT_PUBLIC_SENTRY_DSN=
ARG NEXT_PUBLIC_GOOGLE_ANALYTICS=
ARG NEXT_PUBLIC_GOOGLE_TAG_MANAGER=
ENV NEXT_TELEMETRY_DISABLED=1 HOMEPAGE_STANDALONE=true HOMEPAGE_BUILD_ID=$BUILD_ID
# 빠지면 화면 일부가 조용히 고장 나는 값은 빌드에서 막는다.
RUN test -n "$REVISION" && test -n "$BUILD_ID" && test -n "$NEXT_PUBLIC_API_BASE_URL" && test -n "$NEXT_PUBLIC_KAKAO_MAP_JS_KEY" \
  || { echo 'REVISION, BUILD_ID, NEXT_PUBLIC_API_BASE_URL, NEXT_PUBLIC_KAKAO_MAP_JS_KEY 가 필요하다.' >&2; exit 1; }
RUN pnpm turbo run build --filter='homepage^...' && pnpm --filter homepage build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build /repo/apps/homepage/.next/standalone ./
COPY --from=build /repo/apps/homepage/.next/static ./apps/homepage/.next/static
COPY --from=build /repo/apps/homepage/public ./apps/homepage/public
# 운영에서는 루트가 읽기 전용이고 이 경로에만 캐시 디스크가 연결된다. node 사용자의 UID/GID 는 1000 이다.
RUN mkdir -p apps/homepage/.next/cache/images && chown -R node:node apps/homepage/.next/cache
ARG REVISION
ARG BUILD_ID
LABEL org.opencontainers.image.source=https://github.com/IT-Cotato/COTATO-FE-v2 \
  org.opencontainers.image.revision=$REVISION \
  cotato.homepage.build=github-actions \
  cotato.homepage.build-id=$BUILD_ID
USER node
EXPOSE 3000
CMD ["node", "apps/homepage/server.js"]
