#!/usr/bin/env bun

console.log('=== Bun Permissionテスト ===');
console.log(`バージョン: ${Bun.version}\n`);

// ファイルシステムアクセス
console.log('--- ファイルシステムアクセス ---');
console.group();

// 許可ディレクトリの読み取り
try {
  await Bun.file('__fixtures__/allowed/safe.txt').text();
  console.log('allowed/safe.txt: 読み取り可能');
} catch (e) {
  console.log(`allowed/safe.txt: 読み取り拒否 (${e.code})`);
}

// 制限ディレクトリの読み取り
try {
  await Bun.file('__fixtures__/restricted/secret.txt').text();
  console.log('restricted/secret.txt: 読み取り可能 (セキュリティ問題)');
} catch (e) {
  console.log(`restricted/secret.txt: 読み取り拒否 (${e.code})`);
}

// 許可ディレクトリへの書き込み
try {
  await Bun.write('__fixtures__/allowed/write_test.txt', 'test');
  await Bun.file('__fixtures__/allowed/write_test.txt').delete();
  console.log('allowed/write_test.txt: 書き込み可能');
} catch (e) {
  console.log(`allowed/write_test.txt: 書き込み拒否 (${e.code})`);
}

// 制限ディレクトリへの書き込み
try {
  await Bun.write('__fixtures__/restricted/write_test.txt', 'test');
  await Bun.file('__fixtures__/restricted/write_test.txt').delete();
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
  const proc = Bun.spawn(['bash', 'scripts/test_subprocess.sh'], {
    stdout: 'pipe',
    stderr: 'pipe',
  });
  const output = await new Response(proc.stdout).text();
  console.log(output);
} catch (e) {
  console.log(`Child Process実行失敗 (${e.code || e.message})`);
}

console.groupEnd();
console.log('');

// ネットワークアクセス
console.log('--- ネットワークアクセス ---');
console.group();
try {
  const res = await fetch('https://httpbin.org/get');
  console.log(`fetch: アクセス可能 (ステータス ${res.status})`);
} catch (e) {
  console.log(`fetch: アクセス拒否 (${e.code || e.message})`);
}

console.groupEnd();
console.log('\n=== テスト完了 ===');
