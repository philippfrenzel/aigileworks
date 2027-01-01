import { animate } from 'animejs';

// The test station appears twice in the itinerary but only once on the map.
const names = [
  ['Request', 'Auftrag'],
  ['Plan', 'Plan'],
  ['Approval', 'Freigabe'],
  ['Setup', 'Einrichten'],
  ['Test', 'Test'],
  ['Fix', 'Korrektur'],
  ['Try again', 'Erneuter Test'],
  ['Check', 'Prüfung'],
  ['Start', 'Start'],
  ['Checks', 'Prüfungen'],
  ['Results', 'Ergebnis'],
  ['Decision', 'Entscheidung'],
  ['Handover', 'Übergabe'],
];

export function initRoute(motion) {
  const route = document.querySelector('.route');
  const panel = route.querySelector('.route-panel');
  const text = [...route.querySelectorAll('.route-text p')];
  const tracks = [...route.querySelector('.tracks').children];
  const traces = route.querySelector('.traces');
  const { width, height } = route.querySelector('.metro svg').viewBox.baseVal;
  const train = route.querySelector('.train');
  const prev = route.querySelector('.prev');
  const next = route.querySelector('.next');
  const count = route.querySelector('.route-count');
  const last = tracks.length;
  let current = -1;
  let guided = false;
  let frame = 0;
  let pin = 0;
  let previous = -1;

  function makeLeg(path, parent) {
    const trace = path.cloneNode();
    parent.append(trace);
    const length = path.getTotalLength();
    trace.style.strokeDasharray = length;
    trace.style.strokeDashoffset = length;
    const animation = animate(trace, {
      strokeDashoffset: [length, 0],
      duration: 1000,
      autoplay: false,
      ease: 'linear',
    });
    return { path, length, animation };
  }

  // One scroll interval can contain several tracks. All use the same clock,
  // regardless of how far each marker travels to reach the next station.
  const legs = tracks.map((track) => {
    if (track.matches('path')) return [makeLeg(track, traces)];
    const group = track.cloneNode(false);
    traces.append(group);
    return [...track.children].map((path) => makeLeg(path, group));
  });
  const branch = legs.findIndex((group) => group.length > 1);
  const agents = [
    ['Invoice', 'Beleg'],
    ['Access', 'Zugriff'],
    ['Sending', 'Versand'],
  ];
  const trains = agents.map((_, i) => {
    if (!i) return train;
    const clone = train.cloneNode(true);
    train.parentNode.append(clone);
    return clone;
  });

  function station(leg, index, title, below) {
    const point = leg.path.getPointAtLength(index ? leg.length : 0);
    const button = document.createElement('button');
    button.type = 'button';
    button.style.left = (point.x / width) * 100 + '%';
    button.style.top = (point.y / height) * 100 + '%';
    button.className = 'station';
    if (index === branch + 1) button.classList.add('specialist');
    if ([2, last - 1].includes(index)) button.classList.add('approval');
    if (below) button.classList.add('below');
    button.addEventListener('click', () => go(index));
    route.querySelector('.stops').append(button);
    return { button, index, title };
  }
  const stations = names.flatMap((title, i) => {
    if (i === 6) return [];
    if (i === branch + 1) return legs[branch].map((leg, j) => station(leg, i, agents[j], false));
    return [station(legs[Math.max(0, i - 1)][0], i, title, [3, 7, 8, last].includes(i))];
  });

  function label() {
    const lang = Number(document.documentElement.lang === 'de');
    stations.forEach(({ button, title }) => {
      button.textContent = title[lang];
    });
    prev.setAttribute('aria-label', lang ? 'Vorherige Station' : 'Previous stop');
    next.setAttribute('aria-label', lang ? 'Nächste Station' : 'Next stop');
    count.textContent =
      String(current + 1).padStart(2, '0') + ' / ' + names.length + ' · ' + names[current][lang];
  }

  function render(position) {
    // Snap subpixel scroll rounding to the station so the three markers collapse into one.
    if (Math.abs(position - Math.round(position)) < 0.005) position = Math.round(position);
    if (previous === position) return;
    previous = position;
    route.classList.toggle('reports-ready', position >= branch + 2);
    const index = Math.round(position);
    if (index !== current) {
      current = index;
      stations.forEach(({ button, index: i }) =>
        button.setAttribute('aria-pressed', String(i === (index === 6 ? 4 : index))),
      );
      text.forEach((p, i) => {
        p.style.visibility = index === i ? 'visible' : 'hidden';
        p.setAttribute('aria-hidden', String(index !== i));
      });
      prev.disabled = index === 0;
      next.disabled = index === last;
      label();
    }
    const segment = Math.min(Math.floor(position), last - 1);
    const group = legs[segment];
    trains.forEach((marker, i) => {
      const leg = group[i];
      marker.style.display = leg ? '' : 'none';
      if (!leg) return;
      marker.classList.toggle('agent', group.length > 1);
      const at = leg.path.getPointAtLength((position - segment) * leg.length);
      marker.setAttribute('transform', 'translate(' + at.x + ' ' + at.y + ')');
    });
    legs.forEach((group, i) => {
      const time = Math.min(1, Math.max(0, position - i)) * 1000;
      group.forEach(({ animation }) => animation.seek(time));
    });
  }

  // Read fresh geometry because the service accordions above can change height.
  function sync() {
    frame = 0;
    if (!guided) return;
    const rect = route.getBoundingClientRect();
    const progress = (pin - rect.top) / (rect.height - panel.offsetHeight);

    render(Math.min(1, Math.max(0, progress)) * last);
  }

  function measure() {
    // Short screens can scroll past the introduction, keeping the map and captions together.
    pin = Math.min(0, innerHeight - panel.offsetHeight);
    const mapTop =
      route.querySelector('.metro').getBoundingClientRect().top - panel.getBoundingClientRect().top;
    guided = !motion.matches && mapTop + pin >= 0;
    panel.style.setProperty('--route-pin', pin + 'px');
    route.classList.toggle('guided', guided);
    if (guided) sync();
    else render(Math.max(0, current));
  }

  function go(index) {
    if (!guided) return render(index);
    const top = scrollY + route.getBoundingClientRect().top - pin;
    window.scrollTo({
      top: top + ((route.offsetHeight - panel.offsetHeight) * index) / last,
      behavior: 'smooth',
    });
  }

  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  window.addEventListener(
    'scroll',
    () => {
      if (guided && !frame) frame = requestAnimationFrame(sync);
    },
    { passive: true },
  );
  motion.addEventListener('change', measure);
  window.addEventListener('resize', measure);
  new MutationObserver(label).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  const observer = new ResizeObserver(measure);
  observer.observe(panel);
  observer.observe(document.querySelector('#what-we-do'));
  render(0);
  measure();
}
