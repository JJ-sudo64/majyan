/**
 * アプリ（Android の WebView など）やタブが裏に回ったとき、鳴っている音をすべて止め、
 * 戻ってきたら「こちらが止めたもの」だけを再開する。
 *
 * BGM・ボイス・効果音は別々の <audio>（HTMLMediaElement）で鳴っているので、個別に直さず
 * play()/pause() をここで一括して見張る。裏にいる間に新しく play() された音は、
 * 鳴らさずに取っておいて、戻ったときに鳴らす。
 * Web Audio（カウントダウンのビープ等）は onWebAudio で呼び出し側に止め/再開を任せる。
 */
export function installBackgroundAudioPause(onWebAudio?: (suspended: boolean) => void): void {
  if (typeof document === "undefined" || typeof HTMLMediaElement === "undefined") return;
  const proto = HTMLMediaElement.prototype;
  if ((proto as { __bgAudioPatched?: boolean }).__bgAudioPatched) return;
  (proto as { __bgAudioPatched?: boolean }).__bgAudioPatched = true;

  const origPlay = proto.play;
  const origPause = proto.pause;
  /** 一度でも play() された要素（弱参照。使い終わったものは自然に消える）。 */
  const known = new Set<WeakRef<HTMLMediaElement>>();
  const refs = new WeakMap<HTMLMediaElement, WeakRef<HTMLMediaElement>>();
  /** 裏に回ったせいで止まっている（戻ったら再開する）要素。 */
  const heldBack = new Set<HTMLMediaElement>();

  proto.play = function (this: HTMLMediaElement): Promise<void> {
    if (!refs.has(this)) {
      const ref = new WeakRef(this);
      refs.set(this, ref);
      known.add(ref);
    }
    if (document.hidden) {
      heldBack.add(this);
      return Promise.resolve();
    }
    heldBack.delete(this);
    return origPlay.call(this);
  };
  proto.pause = function (this: HTMLMediaElement): void {
    // アプリが自分で止めたものは、戻っても再開しない。
    heldBack.delete(this);
    origPause.call(this);
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      for (const ref of known) {
        const el = ref.deref();
        if (!el) {
          known.delete(ref);
          continue;
        }
        if (!el.paused && !el.ended) {
          heldBack.add(el);
          origPause.call(el);
        }
      }
      onWebAudio?.(true);
    } else {
      onWebAudio?.(false);
      for (const el of [...heldBack]) {
        heldBack.delete(el);
        void origPlay.call(el).catch(() => {});
      }
    }
  });
}
