import { describe, expect, it } from 'vitest';
import { BackGuard, type BackResult } from './backButton';

function setup() {
  const pushed: unknown[] = [];
  const guard = new BackGuard({ pushState: (data) => pushed.push(data) });
  return { guard, pushed };
}

describe('「戻る」の受け止め', () => {
  it('ホーム以外の画面に入ると、履歴に印を1つだけ置く', () => {
    const { guard, pushed } = setup();
    guard.enter();
    guard.enter(); // 画面を次々に移っても、印は1つ
    expect(pushed).toHaveLength(1);
  });

  it('運動中のように、とどまる画面では、戻る操作のたびに印を置き直す（何回押してもアプリが閉じない）', () => {
    const { guard, pushed } = setup();
    guard.enter();
    let calls = 0;
    const pause = (): BackResult => {
      calls++;
      return 'stay';
    };
    guard.popped(pause);
    guard.popped(pause);
    guard.popped(pause);
    expect(calls).toBe(3);
    expect(pushed).toHaveLength(4);
  });

  it('ホームへ戻る画面では、印を置き直さない（ホームでの「戻る」はアプリを閉じる）', () => {
    const { guard, pushed } = setup();
    guard.enter();
    guard.popped(() => 'leave');
    expect(pushed).toHaveLength(1);
    // もう一度ホーム以外の画面に入ると、また印を置く
    guard.enter();
    expect(pushed).toHaveLength(2);
  });
});
