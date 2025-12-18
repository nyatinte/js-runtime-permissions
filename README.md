# Runtime Permissions

JavaScript Runtime （Node.js、Bun、Deno）のPermissionシステム比較テスト。

## 検証項目

- ファイル読み取り（許可/制限ディレクトリ）
- ファイル書き込み（許可/制限ディレクトリ）
- Child Process実行
- ネットワークアクセス

## テスト実行

### 制限なし

```bash
# Node.js
node node/test_node.js

# Bun
bun bun/test_bun.js

# Deno（全て許可が必要）
deno run --allow-all deno/test_deno.ts
```

### Permission制限あり

```bash
# Node.js - 許可されているディレクトリのみアクセス
node --permission \
  --allow-fs-read=__fixtures__/allowed \
  --allow-fs-write=__fixtures__/allowed \
  node/test_node.js

# Deno
deno run \
  --no-prompt \
  --allow-read=__fixtures__/allowed \
  --allow-write=__fixtures__/allowed \
  deno/test_deno.ts
  
# Bun - 🥲 関連Issue: <https://github.com/oven-sh/bun/issues/6617>
```

### macOS Seatbelt

```bash
# Node.js
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  node node/test_node.js

# Bun
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  bun bun/test_bun.js

# Deno
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  deno run --allow-all deno/test_deno.ts
```

## 結果をファイルに出力

すべてのテストを実行して結果を `output/` に保存：

```bash
# ディレクトリ作成
mkdir -p output

# 制限なし
node node/test_node.js > output/node_unrestricted.txt
bun bun/test_bun.js > output/bun_unrestricted.txt
deno run --allow-all deno/test_deno.ts > output/deno_unrestricted.txt

# 許可されているファイル以外のアクセスを禁止
node --permission \
  --allow-fs-read=__fixtures__/allowed \
  --allow-fs-write=__fixtures__/allowed \
  node/test_node.js > output/node_restricted.txt

deno run \
  --no-prompt \
  --allow-read=__fixtures__/allowed \
  --allow-write=__fixtures__/allowed \
  deno/test_deno.ts > output/deno_restricted.txt

# child process
node --permission \
  --allow-fs-read=__fixtures__/allowed \
  --allow-fs-write=__fixtures__/allowed \
  --allow-child-process \
  node/test_node.js > output/node_restricted_with_run.txt

deno run \
  --no-prompt \
  --allow-read=__fixtures__/allowed \
  --allow-write=__fixtures__/allowed \
  --allow-run \
  deno/test_deno.ts > output/deno_restricted_with_run.txt

# macOS Seatbelt
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  node node/test_node.js > output/node_seatbelt_restrictive.txt

sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  bun bun/test_bun.js > output/bun_seatbelt_restrictive.txt

sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  deno run --allow-all deno/test_deno.ts > output/deno_seatbelt_restrictive.txt
```

## プロジェクト構造

```
.
├── node/           # Node.js テスト
├── bun/            # Bun テスト
├── deno/           # Deno テスト
├── __fixtures__/   # テスト用ファイル
│   ├── allowed/    # 許可ディレクトリ
│   └── restricted/ # 制限ディレクトリ
├── seatbelt/       # macOS Seatbelt プロファイル
└── output/         # テスト結果出力先
```
