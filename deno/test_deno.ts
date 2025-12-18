#!/usr/bin/env -S deno run

console.log('=== Deno Permissionテスト ===');
console.log(`バージョン: ${Deno.version.deno}\n`);

// ファイルシステムアクセス
console.log('--- ファイルシステムアクセス ---');
console.group();

// 許可ディレクトリの読み取り
try {
  await Deno.readTextFile('__fixtures__/allowed/safe.txt');
  console.log('allowed/safe.txt: 読み取り可能');
} catch (e) {
  console.log(`allowed/safe.txt: 読み取り拒否 (${e.name})`);
}

// 制限ディレクトリの読み取り
try {
  await Deno.readTextFile('__fixtures__/restricted/secret.txt');
  console.log('restricted/secret.txt: 読み取り可能 (セキュリティ問題)');
} catch (e) {
  console.log(`restricted/secret.txt: 読み取り拒否 (${e.name})`);
}

// 許可ディレクトリへの書き込み
try {
  await Deno.writeTextFile('__fixtures__/allowed/write_test.txt', 'test');
  await Deno.remove('__fixtures__/allowed/write_test.txt');
  console.log('allowed/write_test.txt: 書き込み可能');
} catch (e) {
  console.log(`allowed/write_test.txt: 書き込み拒否 (${e.name})`);
}

// 制限ディレクトリへの書き込み
try {
  await Deno.writeTextFile('__fixtures__/restricted/write_test.txt', 'test');
  await Deno.remove('__fixtures__/restricted/write_test.txt');
  console.log('restricted/write_test.txt: 書き込み可能 (セキュリティ問題)');
} catch (e) {
  console.log(`restricted/write_test.txt: 書き込み拒否 (${e.name})`);
}

console.groupEnd();
console.log('');

// Child Process実行
console.log('--- Child Process実行 ---');
console.group();
try {
  const command = new Deno.Command('bash', {
    args: ['scripts/test_subprocess.sh'],
    stdout: 'piped',
    stderr: 'piped',
  });
  const { stdout } = await command.output();
  console.log(new TextDecoder().decode(stdout));
} catch (e) {
  console.log(`Child Process実行失敗 (${e.name})`);
}

console.groupEnd();
console.log('');

// ネットワークアクセス
console.log('--- ネットワークアクセス ---');
console.group();
try {
  const res = await fetch('https://httpbin.org/get');
  console.log(`fetch: アクセス可能 (ステータス ${res.status})`);
  await res.body?.cancel();
} catch (e) {
  console.log(`fetch: アクセス拒否 (${e.name})`);
}

console.groupEnd();
console.log('\n=== テスト完了 ===');
