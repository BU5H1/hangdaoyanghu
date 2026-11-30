# 琼州海峡航道养护（演示系统）

前端的 Vue 3 + Element Plus + Vite 演示站，后端 Spring Boot 3 + H2。所有数据为演示编造数据，未接入真实系统。

## 目录

| 路径 | 说明 |
| --- | --- |
| `frontend/` | 前端工程（`src/views` 页面、`src/config/modules.js` 由 `tools/gen.py` 生成、`src/mock` 演示数据层） |
| `backend/` | 后端工程（`pom.xml` + `src/main/java` 的通用 CRUD 模块） |
| `db/` | H2 建表与种子 SQL（后端 `src/main/resources/db` 是同一份） |
| `tools/` | 生成器与种子脚本（`gen.py` 生成模块清单、`gen_seed.py` 生成演示数据、`build_backend.sh` 编译） |
| `docs/` | `README.md` 是逐轮改动台账，另有接口与库表设计 |
| `handoff/` | 每轮交接文档（环境、改动、验证、已知边界） |

## 本地运行

前端（5173）：

```bash
cd frontend
node node_modules/vite/bin/vite.js --port 5173 --strictPort --host 127.0.0.1
```

首次需要装依赖：`node C:/Users/Administrator/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.cjs install`

后端（8088）：`tools/build_backend.sh` 产出的 `maintenance.jar`，运行时用

```bash
java -Djava.io.tmpdir=<可写目录> -jar maintenance.jar --spring.profiles.active=dev
```

> Windows 上编译后端必须把工作副本放到 JVM 可写的 ASCII 目录（脚本默认用 `/d/guanzhou/yh_build/backend`），否则 javac 会 AccessDenied。
> `vite build` 要先把 `TMP` / `TEMP` 指到工作区内（如 `_tmp/tmp_esb`），否则 esbuild 临时目录权限报错。

## 不进仓库的内容

`.gitignore` 排除了依赖、构建产物和演示物料：`node_modules/`、`dist/`、`target/`、`_tmp/`、`_shots/`、`_ref/`、`养护系统mhtml/`、`*.mkv` 等。其中 `_shots/` 是逐轮验证截图（约 190 MB，文档里有引用），需要留档时可单独 `git add -f`。

## 并行开发（git worktree）

一条任务一条分支、一个独立检出目录，互不覆盖。任务空间统一放在仓库外的 `D:\dsh_work\worktree-space\<任务名>\`（worktree-space 插件托管，容器根已确认为 `D:\dsh_work\worktree-space`），验收门槛默认 `none`。

原生命令等价于：

```bash
# 在仓库根目录执行，任务目录放在仓库外
git worktree add -b task/<任务名> ../wt-<任务名> main
```

- 每个 worktree 需要自己的 `frontend/node_modules`（`pnpm install`，磁盘占用靠 pnpm 硬链接基本不翻倍）。
- 前端端口要错开：`--port 5174`、`5175`…；后端同理（`--server.port=8089`）。
- 收尾：合并回 `main` 后 `git worktree remove ../wt-<任务名>`，再 `git branch -d task/<任务名>`。
