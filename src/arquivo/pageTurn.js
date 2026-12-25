// The printed side stays still. Its exposed edge and the curled underside
// follow the same line, even when the newspaper is taller than it is wide.
export function turnSheet(page, fold, backwards) {
  const { width, height } = page.getBoundingClientRect();
  const edge = [];
  const curl = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const lift = Math.sin(Math.PI * t);
    const top = (1 - t) * (1.22 - .16 * t);
    const bottom = 1 - t - .08 * lift - .04 * t;
    const tilt = Math.atan((bottom - top) * width / height);
    edge.push({
      clipPath: `polygon(0 0, ${top*100}% 0, ${bottom*100}% 100%, 0 100%)`,
    });
    curl.push({
      transform: `translateX(${top*100}%) skewX(${tilt}rad) scaleX(${lift})`,
    });
  }

  const options = {
    duration: 640, easing: "cubic-bezier(.36,.03,.22,1)", fill: "both",
    direction: backwards ? "reverse" : "normal",
  };
  return [page.animate(edge, options), fold.animate(curl, options)];
}
