# syntax=docker/dockerfile:1@sha256:572cebbc2b15e6f84c077742952674889cb63cd5e9b80abdffcbe587b6f19183
ARG NODE_VERSION=24-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8
ARG GO_VERSION=1.27@sha256:3e9fdd830830e9c6005d172aefd8a14aa1fd193c9975c6cb244b7810173f6d1a

FROM node:${NODE_VERSION} AS client
WORKDIR /app
COPY package.json ./
COPY package-lock.json ./
COPY tsconfig.base.json ./
COPY core/package.json core/
COPY ui/package.json ui/
RUN npm ci
COPY core ./core
COPY ui ./ui
# The UI bundles the release notes at build time for its Release notes window.
COPY .github/release-notes ./.github/release-notes
RUN npm run build --workspace core
RUN npm run build --workspace ui

FROM golang:${GO_VERSION} AS gobuild
WORKDIR /app
COPY go.mod go.sum* ./
RUN go mod download
COPY webembed ./webembed
COPY container ./container
COPY --from=client /app/ui/dist ./webembed/dist
RUN CGO_ENABLED=0 GOOS=linux go build -trimpath -ldflags="-s -w" -o /out/trickwork ./container

FROM gcr.io/distroless/static-debian12:latest@sha256:d75cdd72874d4790092fcb1b058493ecf6bb5bf2b2b897045b00ff01d91843f2 AS runtime
LABEL org.opencontainers.image.title="TrickWork" \
      org.opencontainers.image.description="Turns images into proportional-font-aware ASCII art, self-hosted" \
      org.opencontainers.image.source="https://github.com/junkerderprovinz/trickwork" \
      org.opencontainers.image.licenses="AGPL-3.0"
COPY --from=gobuild /out/trickwork /trickwork
ENV PORT=3210
EXPOSE 3210
USER nonroot:nonroot
ENTRYPOINT ["/trickwork"]
