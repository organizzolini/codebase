// jsdom animates nothing: an element's `animate` is answered with an
// animation that keeps what it was asked and finishes when a test says.

/** One turn asked of an element. */
export interface RecordedAnimation {
  cancelled: boolean;
  /** Milliseconds from the first keyframe to the last. */
  duration: number;
  /** Ends the animation, as the browser does after its duration. */
  finish: () => void;
  keyframes: Keyframe[];
  paused: boolean;
}

/** Answers `animate` for the test, keeping every animation asked for. */
export function installAnimations(): RecordedAnimation[] {
  const animations: RecordedAnimation[] = [];

  Element.prototype.animate = (keyframes, options): Animation => {
    const duration =
      typeof options === "object" ? Number(options.duration) : Number.NaN;

    // Browsers refuse these too.
    if (!(duration >= 0)) {
      throw new TypeError(`The duration ${String(duration)} is not valid`);
    }

    const target = new EventTarget();
    const recorded: RecordedAnimation = {
      cancelled: false,
      duration,
      finish: () => {
        target.dispatchEvent(new Event("finish"));
      },
      keyframes: Array.isArray(keyframes) ? keyframes : [],
      paused: false,
    };

    const animation = Object.assign(target, {
      cancel: () => {
        recorded.cancelled = true;
      },
      pause: () => {
        recorded.paused = true;
      },
    });

    if (!isAnimation(animation)) {
      throw new Error("The recorded animation cannot be cancelled");
    }

    animations.push(recorded);

    return animation;
  };

  return animations;
}

/** Whether something is cancelled as an animation is. */
function isAnimation(value: object): value is Animation {
  return "cancel" in value;
}
