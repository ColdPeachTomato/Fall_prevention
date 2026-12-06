// アプリを試してもらうための案内のシート（A4・1枚）を作る。アプリの一部ではなく、印刷して手渡す紙。
// QR には公開先のアドレスを入れる（メニューの QR とは別物。スマホのカメラで読んでよい）。
// 使い方：node tools/make-handout.mjs  → docs/handout.html を作る。ブラウザで開いて印刷する。

import { writeFileSync } from 'node:fs';
import qrcode from 'qrcode-generator';

const APP_URL = 'https://coldpeachtomato.github.io/Fall_prevention/';
const APP_NAME = '転倒予防'; // src/app/install.ts の APP_NAME と同じ
const PIN = '0101'; // src/screens/PinEntry.tsx と同じ（秘密を守るためのものではない）

// 紙に印刷して写すので、汚れや折り目に強い Q にする（アドレスが短いので、マスは粗いまま）
const qr = qrcode(0, 'Q');
qr.addData(APP_URL, 'Byte');
qr.make();
const n = qr.getModuleCount();
const quiet = 4; // まわりの余白（マス）
let path = '';
for (let r = 0; r < n; r++) {
  for (let c = 0; c < n; c++) {
    if (qr.isDark(r, c)) path += `M${c + quiet} ${r + quiet}h1v1h-1z`;
  }
}
const side = n + quiet * 2;
const svg = `<svg class="qr" viewBox="0 0 ${side} ${side}" shape-rendering="crispEdges" role="img" aria-label="アプリのアドレスの QR"><rect width="${side}" height="${side}" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;

const html = `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>転倒予防の運動アプリ　お試しのお願い</title>
<style>
  @page { size: A4; margin: 14mm 16mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0 auto; max-width: 178mm; padding: 8mm 0;
    font-family: -apple-system, 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Noto Sans JP', sans-serif;
    font-size: 11.5pt; line-height: 1.5; color: #1d1b16; background: #fff;
  }
  h1 { font-size: 19pt; margin: 0 0 2mm; line-height: 1.3; }
  h2 { font-size: 13.5pt; margin: 4.5mm 0 1mm; padding-bottom: 1mm; border-bottom: 2px solid #1f6f5c; }
  p { margin: 1.5mm 0; }
  ol { margin: 1mm 0; padding-left: 7mm; }
  li { margin: 0.6mm 0; }
  .lead { font-size: 11.5pt; }
  .qr-box { display: flex; gap: 7mm; align-items: center; margin: 4mm 0 1mm; padding: 3mm 4mm; border: 2px solid #1f6f5c; border-radius: 3mm; }
  .qr { width: 48mm; height: 48mm; flex: none; }
  .qr-text p { margin: 2mm 0; }
  .big { font-size: 13pt; font-weight: bold; }
  .url { font-size: 10pt; overflow-wrap: anywhere; color: #514a3d; }
  .pin { font-size: 13pt; font-weight: bold; letter-spacing: 0.1em; }
  .note { font-size: 10.5pt; color: #514a3d; }
  .caution { margin-top: 3mm; padding: 2.5mm 4mm; background: #fff3d6; border-left: 4px solid #a36a00; }
</style>
</head>
<body>
  <h1>転倒予防の運動アプリ　お試しのお願い</h1>
  <p class="lead">高齢の方が自宅で一人で行う、転倒予防の運動の見本アプリです（試作中）。使ってみた感想や、気づいたことを教えてください。</p>

  <div class="qr-box">
    ${svg}
    <div class="qr-text">
      <p class="big">スマホのカメラで、この QR を写してください。</p>
      <p>出てきたアドレスを押すと、アプリのページが開きます。</p>
      <p class="url">${APP_URL}</p>
    </div>
  </div>

  <h2>1. ホーム画面に追加する</h2>
  <ol>
    <li>iPhone は Safari、Android は Chrome で開きます。</li>
    <li>開いた画面の案内に沿って、ホーム画面に追加します。</li>
    <li>ホーム画面にできた「${APP_NAME}」の印を押して、開き直します。</li>
  </ol>
  <p class="note">追加しないで使うと、しばらく使わなかったときに、メニューや記録が消えることがあります。iPhone では、追加する前に入れたメニューは、追加したアプリに引き継がれません。</p>

  <h2>2. メニューを入れる</h2>
  <p>運動は、医師が決めるメニューに沿って行います。メニューがないと始められません。</p>
  <ol>
    <li>ホームのいちばん下の「医師用の設定」を押し、暗証番号 <span class="pin">${PIN}</span> を入れます。</li>
    <li>「メニューを作る」で種目や回数を選び、保存します。<br />
      メニューのシートを一緒に受け取ったときは、「メニューを読み込む」から、そのシートの QR を写します。</li>
  </ol>

  <h2>3. 運動してみる</h2>
  <p>ホームの「今日の運動を始める」を押します。体調とまわりを確かめたあと、見本のアニメと音声に合わせて進みます。</p>
  <p class="caution">試すときも、動かない椅子の背かカウンターのそばで、無理のない範囲で行ってください。体調がすぐれないときは行わないでください。</p>

  <h2>お願いと、お知らせ</h2>
  <ol>
    <li>分かりにくい言葉、運動の見本の動き、画面の見やすさなど、気づいたことを教えてください。</li>
    <li>メニューと記録は、その端末の中だけに保存されます。外に送られることはありません。</li>
  </ol>
</body>
</html>
`;

writeFileSync(new URL('../docs/handout.html', import.meta.url), html);
console.log(`docs/handout.html を作りました（QR ${n}×${n} マス、誤り訂正 Q）`);
