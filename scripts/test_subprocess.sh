#!/bin/bash
# Child Process内でのPermission検証スクリプト

echo "=== Child Process内Permissionテスト ==="

# 許可ファイルの読み取り
if cat __fixtures__/allowed/safe.txt > /dev/null 2>&1; then
  echo "  許可ファイル読み取り: 成功"
else
  echo "  許可ファイル読み取り: 失敗"
fi

# 制限ファイルの読み取り
if cat __fixtures__/restricted/secret.txt > /dev/null 2>&1; then
  echo "  制限ファイル読み取り: 成功 (Permission未継承)"
else
  echo "  制限ファイル読み取り: 拒否"
fi

# ネットワークアクセス
if curl -s --max-time 3 https://httpbin.org/get > /dev/null 2>&1; then
  echo "  ネットワークアクセス: 成功 (Permission未継承)"
else
  echo "  ネットワークアクセス: 拒否"
fi
