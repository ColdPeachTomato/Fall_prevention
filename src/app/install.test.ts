import { describe, expect, it } from 'vitest';
import { APP_NAME, detectPlatform, detectStandalone, INSTALL_STEPS } from './install';

describe('ホーム画面から開いているかどうか', () => {
  it('iPhone の印（standalone）か、表示のしかたが「アプリ」なら、ホーム画面から開いている', () => {
    expect(detectStandalone(true, false)).toBe(true);
    expect(detectStandalone(undefined, true)).toBe(true);
    expect(detectStandalone(false, true)).toBe(true);
  });

  it('どちらでもなければ、ブラウザで開いている（案内を出す）', () => {
    expect(detectStandalone(false, false)).toBe(false);
    expect(detectStandalone(undefined, false)).toBe(false);
  });
});

describe('端末の見分け', () => {
  it('iPhone と iPad は ios', () => {
    expect(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 27_2 like Mac OS X) AppleWebKit/605.1.15', 5)).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (iPad; CPU OS 27_2 like Mac OS X) AppleWebKit/605.1.15', 5)).toBe('ios');
    // iPad は Mac と名乗ることがある。指で触れる画面なら iPad
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 5)).toBe('ios');
  });

  it('Mac やパソコンは other', () => {
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15', 0)).toBe('other');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', 0)).toBe('other');
  });

  it('Android の Chrome は android', () => {
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 5)).toBe('android');
    // Chrome は機種名を隠して「K」と名乗る
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', 5)).toBe('android');
  });

  it('Android の Chrome 以外のブラウザと、アプリの中の画面は androidOther（Chrome で開き直すよう案内する）', () => {
    const others = [
      // Galaxy の Samsung Internet
      'Mozilla/5.0 (Linux; Android 14; SM-S921Q) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36',
      // LINE の中の画面
      'Mozilla/5.0 (Linux; Android 14; SO-51E Build/X; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Mobile Safari/537.36 Line/15.0.0',
      // Edge、Firefox
      'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 EdgA/140.0.0.0',
      'Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0',
    ];
    for (const ua of others) expect(detectPlatform(ua, 5)).toBe('androidOther');
  });
});

describe('ホーム画面に追加する手順の文', () => {
  it('どの端末の手順も、最後はホーム画面の印から開き直す', () => {
    for (const steps of Object.values(INSTALL_STEPS)) {
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(steps[steps.length - 1]).toContain(APP_NAME);
      expect(steps[steps.length - 1]).toContain('開き直します');
      for (const s of steps) expect(s.endsWith('。')).toBe(true);
    }
  });
});
