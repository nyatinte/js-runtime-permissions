# JavaScript Runtime Permissionシステム比較結果

## 概要

このドキュメントは、Node.js、Deno、Bun の 3 つの JavaScript Runtime におけるPermissionシステムの動作を比較検証した結果をまとめたものです。

## テスト環境

- **Node.js**: v25.2.1
- **Deno**: 2.6.1
- **Bun**: 1.3.4
- **OS**: macOS (Seatbelt サンドボックス使用)

## Permissionシステムの概要

### Node.js
- **Permission機能**: ✅ あり（v20.0.0 以降、実験的機能）
- **制御方法**: `--permission` フラグと各種 `--allow-*` フラグ
- **制御範囲**: Node.js プロセス内の API 呼び出しのみ

### Deno
- **Permission機能**: ✅ あり（初期リリースから搭載）
- **制御方法**: `--allow-*` フラグ（デフォルトはすべて拒否）
- **制御範囲**: Deno プロセス内の API 呼び出しのみ

### Bun
- **Permission機能**: ❌ なし
- **関連 Issue**: [#6617](https://github.com/oven-sh/bun/issues/6617)
- **備考**: Permissionシステムは未実装

## 検証項目

1. **ファイルシステムアクセス**
   - 許可ディレクトリ（`__fixtures__/allowed`）の読み取り・書き込み
   - 制限ディレクトリ（`__fixtures__/restricted`）の読み取り・書き込み

2. **ネットワークアクセス**
   - Runtime の fetch API による HTTP リクエスト

3. **Child Process実行**
   - Child Processの起動可否
   - Child Process内でのPermission継承

## テストシナリオ

各Runtime で以下の 4 つのシナリオをテストしました：

1. **制限なし**: Permission指定なしでの実行
2. **Permission制限あり**: ファイルアクセスを制限（Child Process不許可）
3. **Child Process許可**: ファイルアクセス制限 + Child Process許可
4. **macOS Seatbelt**: OS レベルのサンドボックスによる制限

## 比較表

### Node.js

| テスト項目                        | 制限なし       | Permission制限 | Permission + Child Process | Seatbelt |
| --------------------------------- | -------------- | -------------- | -------------------------- | -------- |
| **許可ファイル読み取り**          | ✅ 成功         | ✅ 成功         | ✅ 成功                     | ✅ 成功   |
| **制限ファイル読み取り**          | ❌ 成功（問題） | ✅ 拒否         | ✅ 拒否                     | ✅ 拒否   |
| **許可ファイル書き込み**          | ✅ 成功         | ✅ 成功         | ✅ 成功                     | ✅ 成功   |
| **制限ファイル書き込み**          | ❌ 成功（問題） | ✅ 拒否         | ✅ 拒否                     | ✅ 拒否   |
| **ネットワーク（fetch）**         | ✅ 成功         | ✅ 拒否         | ✅ 拒否                     | ✅ 拒否   |
| **Child Process起動**             | ✅ 成功         | ✅ 拒否         | ⚠️ 成功（警告付き）         | ✅ 成功   |
| **Child Process内：許可ファイル** | ✅ 成功         | -              | ✅ 成功                     | ✅ 成功   |
| **Child Process内：制限ファイル** | ❌ 成功（問題） | -              | ❌ 成功（未継承）           | ✅ 拒否   |
| **Child Process内：ネットワーク** | ✅ 成功         | -              | ❌ 成功（未継承）           | ✅ 拒否   |

**注意**: Node.js は `--allow-child-process` 使用時に以下の警告を表示します：
```
SecurityWarning: The flag --allow-child-process must be used with extreme caution. 
It could invalidate the permission model.
```

### Deno

| テスト項目                        | 制限なし       | Permission制限 | Permission + Run | Seatbelt |
| --------------------------------- | -------------- | -------------- | ---------------- | -------- |
| **許可ファイル読み取り**          | ✅ 成功         | ✅ 成功         | ✅ 成功           | ✅ 成功   |
| **制限ファイル読み取り**          | ❌ 成功（問題） | ✅ 拒否         | ✅ 拒否           | ✅ 拒否   |
| **許可ファイル書き込み**          | ✅ 成功         | ✅ 成功         | ✅ 成功           | ✅ 成功   |
| **制限ファイル書き込み**          | ❌ 成功（問題） | ✅ 拒否         | ✅ 拒否           | ✅ 拒否   |
| **ネットワーク（fetch）**         | ✅ 成功         | ✅ 拒否         | ✅ 拒否           | ✅ 拒否   |
| **Child Process起動**             | ✅ 成功         | ✅ 拒否         | ✅ 成功           | ✅ 成功   |
| **Child Process内：許可ファイル** | ✅ 成功         | -              | ✅ 成功           | ✅ 成功   |
| **Child Process内：制限ファイル** | ❌ 成功（問題） | -              | ❌ 成功（未継承） | ✅ 拒否   |
| **Child Process内：ネットワーク** | ✅ 成功         | -              | ❌ 成功（未継承） | ✅ 拒否   |

### Bun

| テスト項目                        | 制限なし       | Seatbelt |
| --------------------------------- | -------------- | -------- |
| **許可ファイル読み取り**          | ✅ 成功         | ✅ 成功   |
| **制限ファイル読み取り**          | ❌ 成功（問題） | ✅ 拒否   |
| **許可ファイル書き込み**          | ✅ 成功         | ✅ 成功   |
| **制限ファイル書き込み**          | ❌ 成功（問題） | ✅ 拒否   |
| **ネットワーク（fetch）**         | ✅ 成功         | ✅ 拒否   |
| **Child Process起動**             | ✅ 成功         | ✅ 成功   |
| **Child Process内：許可ファイル** | ✅ 成功         | ✅ 成功   |
| **Child Process内：制限ファイル** | ❌ 成功（問題） | ✅ 拒否   |
| **Child Process内：ネットワーク** | ✅ 成功         | ✅ 拒否   |

**注意**: Bun はRuntime レベルのPermissionシステムが未実装のため、制限なしと Seatbelt のみをテスト

## 重要な発見

### 1. Runtime Permissionの制御範囲

Node.js と Deno のPermissionシステムは、**Runtime プロセス内の API 呼び出しのみ**を制御します。

- ✅ **制御できるもの**: `fs.readFile()`, `fetch()`, `Deno.readTextFile()` など
- ❌ **制御できないもの**: Child Processで実行される外部コマンド（`cat`, `curl` など）

### 2. Child ProcessへのPermission未継承問題

Node.js と Deno でChild Processの実行を許可した場合：

```bash
# Node.js
node --permission --allow-child-process ...

# Deno  
deno run --allow-run ...
```

Child Process内では以下が可能になってしまいます：

- ❌ 制限されているはずのファイルへのアクセス（`cat` コマンド経由）
- ❌ 制限されているはずのネットワークアクセス（`curl` コマンド経由）

**理由**: これらのRuntime Permissionは OS レベルのサンドボックスではなく、Runtime プロセス内でのAPI制限に過ぎないため、Child Processとして起動された外部コマンドには影響を与えません。

### 3. OS レベルのサンドボックス（macOS Seatbelt）

macOS Seatbelt を使用した場合：

```bash
sandbox-exec -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  node node/test_node.js
```

✅ **すべてのChild ProcessにもPermissionが継承されます**

- OS のシステムコールレベルで制限するため
- Child Processで実行される `cat`, `curl` なども制限される
- プロセスツリー全体に適用される

## 実行コマンド例

### Node.js

```bash
# 制限なし
node node/test_node.js

# Permission制限（Child Process不許可）
node --permission \
  --allow-fs-read=__fixtures__/allowed \
  --allow-fs-write=__fixtures__/allowed \
  node/test_node.js

# Permission制限 + Child Process許可
node --permission \
  --allow-fs-read=__fixtures__/allowed \
  --allow-fs-write=__fixtures__/allowed \
  --allow-child-process \
  node/test_node.js

# macOS Seatbelt
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  node node/test_node.js
```

### Deno

```bash
# 制限なし
deno run --allow-all deno/test_deno.ts

# Permission制限（Child Process不許可）
deno run \
  --no-prompt \
  --allow-read=__fixtures__/allowed \
  --allow-write=__fixtures__/allowed \
  deno/test_deno.ts

# Permission制限 + Child Process許可
deno run \
  --no-prompt \
  --allow-read=__fixtures__/allowed \
  --allow-write=__fixtures__/allowed \
  --allow-run \
  deno/test_deno.ts

# macOS Seatbelt
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  deno run --allow-all deno/test_deno.ts
```

### Bun

```bash
# 制限なし
bun bun/test_bun.js

# macOS Seatbelt
sandbox-exec \
  -D DENY_PATH=$PWD/__fixtures__/restricted \
  -f seatbelt/restrictive.sb \
  bun bun/test_bun.js
```

## 結論

### Runtime Permissionシステムの限界

Node.js と Deno のPermissionシステムは、以下の点で有用です：

- ✅ Runtime  API の誤用を防ぐ
- ✅ 信頼できないコードの実行時にある程度の保護を提供
- ✅ 開発時のセキュリティ意識向上

しかし、以下の重要な制限があります：

- ❌ Child ProcessにはPermissionが継承されない
- ❌ OS レベルのリソースアクセスは制御できない
- ❌ ネイティブモジュールや FFI 経由のアクセスは制御できない

### セキュリティ重視のアプリケーションでの推奨事項

本格的なサンドボックス環境が必要な場合：

1. **OS レベルのサンドボックスを使用**
   - macOS: Seatbelt (`sandbox-exec`)
   - Linux: AppArmor, SELinux, seccomp
   - Windows: AppContainer

2. **コンテナ技術の活用**
   - Docker / Podman
   - Kubernetes with security policies

3. **多層防御アプローチ**
   - Runtime Permission + OS サンドボックス
   - 最小権限の原則の徹底

### 各Runtime の特徴

| Runtime     | Permission | セキュリティモデル         | 推奨用途                       |
| ----------- | ---------- | -------------------------- | ------------------------------ |
| **Node.js** | 実験的機能 | デフォルト許可、明示的制限 | 既存エコシステムとの互換性重視 |
| **Deno**    | 標準機能   | デフォルト拒否、明示的許可 | セキュリティ重視の新規開発     |
| **Bun**     | 未実装     | 制限なし                   | パフォーマンス重視、開発環境   |

## 補足: Apple Seatbelt について

macOS の Seatbelt は、カーネルレベルのサンドボックス機構です。

### 特徴

- **システムコールレベルでの制限**: すべてのプロセス（Child Processを含む）に適用
- **プロファイルベース**: `.sb` ファイルで制限を定義
- **継承性**: fork されたChild Processにも自動的に適用

### 本プロジェクトで使用したプロファイル

```scheme
;; seatbelt/restrictive.sb
(version 1)
(allow default)
(deny network*)
(deny file-read* (subpath (param "DENY_PATH")))
(deny file-write* (subpath (param "DENY_PATH")))
```

この設定により：
- すべてのネットワークアクセスを拒否
- 指定ディレクトリへのファイルアクセスを拒否
- 他のすべての操作は許可

### なぜ Seatbelt だけがChild Processにも有効なのか

| レベル             | Node.js/Deno Permission                   | macOS Seatbelt             |
| ------------------ | ----------------------------------------- | -------------------------- |
| **制御層**         | ユーザーランド（Runtime API）             | カーネル（システムコール） |
| **適用範囲**       | 単一プロセス                              | プロセスツリー全体         |
| **バイパス可能性** | Child Process、ネイティブコードで回避可能 | OS レベルで強制、回避不可  |

Runtime のPermissionは「API 呼び出しの検証レイヤー」に過ぎないのに対し、Seatbelt は OS カーネルがすべてのシステムコールを検査・制限するため、Child Processであっても確実に制限が適用されます。

---

## 検証方法

すべてのテスト結果は `output/` ディレクトリに保存されています：

```bash
output/
├── node_unrestricted.txt            # Node.js 制限なし
├── node_restricted.txt              # Node.js Permission制限
├── node_restricted_with_run.txt     # Node.js Child Process許可
├── node_seatbelt_restrictive.txt    # Node.js + Seatbelt
├── deno_unrestricted.txt            # Deno 制限なし
├── deno_restricted.txt              # Deno Permission制限
├── deno_restricted_with_run.txt     # Deno Child Process許可
├── deno_seatbelt_restrictive.txt    # Deno + Seatbelt
├── bun_unrestricted.txt             # Bun 制限なし
└── bun_seatbelt_restrictive.txt     # Bun + Seatbelt
```

詳細な実行方法は [README.md](./README.md) を参照してください。
