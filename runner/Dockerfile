# The compiler runner: go-judge, which boxes in each program, plus the compilers.
# Every image is pinned by digest. Debian packages follow trixie's security updates.
FROM criyle/go-judge:v1.14.2@sha256:f364e32903a4ed8fb8cfb7cc365a8513ac5e7edafa864c34eff94e0ff9e26874 AS judge
FROM golang:1.27.5-trixie@sha256:9e90ede802d84ae4c908cea5ebd9751386bd5c925d94e51c45b38844341e4e50 AS go
# The standard library is built here once, so a run compiles only the student's file.
RUN export GOCACHE=/usr/local/go/std CGO_ENABLED=0 GOFLAGS=-trimpath \
 && go list -export -f '{{if .Export}}packagefile {{.ImportPath}}={{.Export}}{{end}}' std > /usr/local/go/importcfg \
 && rm -rf /usr/local/go/test /usr/local/go/doc /usr/local/go/api
FROM rust:1.101.0-slim-trixie@sha256:80ef3a39857119e38e07dec5b547e64e0834a0454a94786fd3b4addf82d18f97 AS rust
RUN mv "$(rustc --print sysroot)" /usr/local/rust && rm -rf /usr/local/rust/share
FROM mcr.microsoft.com/dotnet/sdk:10.0@sha256:20ea3ff66cb468380b277c332b64cf816a385e44179a11f43fbd9385de4b0f60 AS dotnet
# Only the C# compiler, the reference assemblies and the runtime.
RUN mkdir -p /out/host && cd /usr/share/dotnet \
 && cp -r dotnet /out/ && cp -r host/fxr /out/host/ \
 && mkdir -p /out/shared && cp -r shared/Microsoft.NETCore.App /out/shared/ \
 && cp -r sdk/*/Roslyn/bincore /out/csc \
 && cp -r packs/Microsoft.NETCore.App.Ref/*/ref/net10.0 /out/ref \
 && ls /out/ref/*.dll | sed 's|^/out|-r:/usr/local/dotnet|' > /out/csc.rsp \
 && printf 'global using System;\nglobal using System.Collections.Generic;\nglobal using System.IO;\nglobal using System.Linq;\n' > /out/Usings.cs \
 && printf '{"runtimeOptions":{"tfm":"net10.0","framework":{"name":"Microsoft.NETCore.App","version":"10.0.0"}}}' > /out/main.runtimeconfig.json
FROM node:24-trixie-slim@sha256:fc3d17e5f2086c620cceb5410af6a7b1e44e6e3079865fbd991101784c896fe6 AS node
RUN npm install --prefix /opt/ts --ignore-scripts --no-audit --no-fund typescript@7.1.2 @types/node@24

FROM debian:trixie-slim@sha256:faa19aad47c2bab02ff384beff2e98af8a452d6a089015a639b502e123d48979
RUN apt-get update && apt-get install -y --no-install-recommends \
      gcc g++ libc6-dev nasm python3-minimal python3 openjdk-25-jdk-headless ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*
COPY --from=go /usr/local/go /usr/local/go
COPY --from=rust /usr/local/rust /usr/local/rust
COPY --from=dotnet /out /usr/local/dotnet
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /opt/ts /usr/local/ts
COPY --from=judge /opt/go-judge /opt/go-judge
COPY mount.yaml /opt/mount.yaml
WORKDIR /opt
HEALTHCHECK --interval=10s --timeout=3s CMD curl -fs http://127.0.0.1:5050/version || exit 1
# Docker mounts the container's own cgroup read-only, but go-judge needs to add limits to it.
ENTRYPOINT ["/bin/sh", "-c", "mount -o remount,rw /sys/fs/cgroup && exec /opt/go-judge \"$@\"", "go-judge"]
