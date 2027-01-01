// A ring of filaments changes from a loose bundle through approval to execution.
const tau = 2 * Math.PI;
const samples = 192;
const strands = 72;
const angles = Array.from({ length: samples + 1 }, (_, i) => (tau * i) / samples);
const phases = Array.from({ length: strands }, (_, i) => (tau * i) / strands);
const palettes = [
  ['#ff764d', '#ffb57e', '#9564ed', '#528dff'],
  ['#45baff', '#68eeff', '#5156ed', '#b27aff'],
  ['#ff5076', '#ff9a71', '#f2538b', '#b878ff'],
  ['#22b89b', '#85ffd4', '#23c2c7', '#5684ff'],
  ['#ff7942', '#ffda64', '#ff912d', '#ff547a'],
];

export function createLoop(canvas) {
  const ctx = canvas.getContext('2d');
  const size = Math.min(1200, Math.ceil(canvas.clientWidth * devicePixelRatio), 2 * canvas.clientWidth);
  canvas.width = canvas.height = size;
  ctx.scale(size / 600, size / 600);
  ctx.translate(300, 300);

  const inks = palettes.map((colors) => {
    const ink = ctx.createLinearGradient(-120, -215, 125, 210);
    colors.forEach((color, i) => ink.addColorStop(i / 3, color));
    return ink;
  });

  // Precompute the 3D profiles. Only interpolate their coordinates on scroll.
  const profiles = palettes.map((_, stage) =>
    phases.map((phase) => {
      const points = new Float32Array(angles.length * 2);
      angles.forEach((a, i) => {
        const twist = phase + [2, 3, 2, 6, 4][stage] * a;
        const ripple = [
          32 * Math.sin(3 * a + 0.3),
          40 * Math.sin(5 * a),
          43 * Math.cos(2 * a),
          0,
          38 * Math.cos(3 * a + 1.05),
        ][stage];
        const r = 170 + ripple + [58, 43, 54, 36, 44][stage] * Math.cos(twist);
        const z = 64 * Math.sin(twist) + [75, 32, 56, 0, 22][stage] * Math.sin(2 * a - 0.6);
        points[2 * i] = r * Math.cos(a);
        points[2 * i + 1] =
          r * Math.sin(a) * [0.8, 0.94, 0.78, 1, 0.94][stage] + z * [0.6, 0.3, 0.55, 0, 0.35][stage];
      });
      return points;
    }),
  );

  return (position) => {
    ctx.clearRect(-300, -300, 600, 600);
    ctx.save();
    ctx.strokeStyle = '#b7ccff45';
    ctx.lineWidth = 0.8;
    for (const radius of [268, 282, 105]) {
      ctx.setLineDash(radius === 268 ? [] : [1, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, tau);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let i = 0; i < 120; i++) {
      ctx.rotate(tau / 120);
      ctx.fillStyle = i % 5 ? '#e6eaff40' : '#e6eaff85';
      ctx.fillRect(-0.5, 264, 1, i % 5 ? 3 : 8);
    }

    const from = Math.min(profiles.length - 2, Math.floor(position));
    const t = position - from;
    ctx.globalCompositeOperation = 'lighter';
    ctx.rotate(position * 1.75 - 0.34);
    // Both strokes share one path, so the colour blends without ghost outlines.
    for (let j = 0; j < strands; j++) {
      const a = profiles[from][j];
      const b = profiles[from + 1][j];
      ctx.beginPath();
      for (let i = 0; i < a.length; i += 2) {
        ctx.lineTo(a[i] + (b[i] - a[i]) * t, a[i + 1] + (b[i + 1] - a[i + 1]) * t);
      }
      ctx.lineWidth = j % 8 ? 0.86 : 1.3;
      const brightness = j % 8 ? 0.54 : 0.92;
      for (let k = 0; k < 2; k++) {
        const weight = k ? t : 1 - t;
        if (!weight) continue;
        ctx.strokeStyle = inks[from + k];
        ctx.globalAlpha = brightness * weight;
        ctx.stroke();
      }
    }
    ctx.restore();
  };
}
