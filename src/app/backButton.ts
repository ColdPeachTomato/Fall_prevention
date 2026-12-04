// Android の「戻る」（戻るボタンや、画面の端をなぞる操作）を、アプリの中で受け止める。
// このアプリは画面を状態で切り替えていて、ブラウザの履歴を使わない。そのままだと「戻る」でアプリが閉じ、運動が途切れる。
// そこで、ホーム以外の画面にいる間は、ブラウザの履歴に印を1つ置いておく。「戻る」でその印が使われたら、
// 画面ごとに決めた動き（運動中は一時停止など）をして、アプリの中にとどまるときは印を置き直す。
// ホームでは印を置かないので、ホームでの「戻る」はふつうどおりアプリを閉じる
// （ほかの画面からホームに戻った直後は印が残っていて、1回目の「戻る」では何も起きない）。

import { useEffect, useRef } from 'react';

// 戻る操作のあと、アプリの中の画面（ホーム以外）にとどまるか
export type BackResult = 'stay' | 'leave';

export interface HistoryLike {
  pushState(data: unknown, unused: string): void;
}

const MARK = { fallPreventionBack: true };

export class BackGuard {
  private guarded = false;

  constructor(private readonly history: HistoryLike) {}

  // ホーム以外の画面にいる。印がなければ置く
  enter(): void {
    if (this.guarded) return;
    this.history.pushState(MARK, '');
    this.guarded = true;
  }

  // 「戻る」で印が使われた。画面ごとの動きをして、とどまるなら印を置き直す
  popped(handle: () => BackResult): void {
    this.guarded = false;
    if (handle() === 'stay') this.enter();
  }
}

// inApp：いまホーム以外の画面にいるか。onBack：「戻る」のときの動き（いちばん新しいものを使う）
export function useBackButton(inApp: boolean, onBack: () => BackResult): void {
  const guard = useRef<BackGuard | null>(null);
  const handler = useRef(onBack);
  handler.current = onBack;

  useEffect(() => {
    guard.current = new BackGuard(window.history);
    const onPop = () => guard.current?.popped(() => handler.current());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (inApp) guard.current?.enter();
  }, [inApp]);
}
