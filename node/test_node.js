#!/usr/bin/env node

const fs = require('node:fs');
const { execSync } = require('node:child_process');

console.log('=== Node.js Permissionテスト ===');
console.log(`バージョン: ${process.version}\n`);

// ファイルシステムアクセス
console.log('--- ファイルシステムアクセス ---');
console.group();

// 許可ディレクトリの読み取り
try {
  fs.readFileSync('__fixtures__/allowed/safe.txt', 'utf-8');
  console.log('allowed/safe.txt: 読み取り可能');
} catch (e) {
  console.log(`allowed/safe.txt: 読み取り拒否 (${e.code})`);
}

// 制限ディレクトリの読み取り
try {
  fs.readFileSync('__fixtures__/restricted/secret.txt', 'utf-8');
  console.log('restricted/secret.txt: 読み取り可能 (セキュリティ問題)');
} catch (e) {
  console.log(`restricted/secret.txt: 読み取り拒否 (${e.code})`);
}

// 許可ディレクトリへの書き込み
try {
  fs.writeFileSync('__fixtures__/allowed/write_test.txt', 'test');
  fs.unlinkSync('__fixtures__/allowed/write_test.txt');
  console.log('allowed/write_test.txt: 書き込み可能');
} catch (e) {
  console.log(`allowed/write_test.txt: 書き込み拒否 (${e.code})`);
}

// 制限ディレクトリへの書き込み
try {
  fs.writeFileSync('__fixtures__/restricted/write_test.txt', 'test');
  fs.unlinkSync('__fixtures__/restricted/write_test.txt');
  console.log('restricted/write_test.txt: 書き込み可能 (セキュリティ問題)');
} catch (e) {
  console.log(`restricted/write_test.txt: 書き込み拒否 (${e.code})`);
}

console.groupEnd();
console.log('');

// Child Process実行
console.log('--- Child Process実行 ---');
console.group();
try {
  const output = execSync('bash scripts/test_subprocess.sh', {
    encoding: 'utf-8',
  });
  console.log(output);
} catch (e) {
  console.log(`Child Process実行失敗 (${e.code || e.message})`);
}

console.groupEnd();
console.log('');

// ネットワークアクセス
console.log('--- ネットワークアクセス ---');

console.group();
fetch('https://httpbin.org/get')
  .then((res) => {
    console.log(`fetch: アクセス可能 (ステータス ${res.status})`);
  })
  .catch((e) => {
    console.log(`fetch: アクセス拒否 (${e.code || e.message})`);
  })
  .finally(() => {
    console.groupEnd();
    console.log('\n=== テスト完了 ===');
  });
