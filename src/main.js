import { animate, stagger } from 'animejs';
import './style.css';

const german = {
  navExpertise: 'Was wir tun',
  navApproach: 'So arbeiten wir',
  navAbout: 'Über uns',
  navContact: 'Kontakt',
  heroEyebrow: 'AI ENGINEERING FÜR DAS, WAS KOMMT',
  heroTitle1: 'Intelligenz, die',
  heroTitle2: 'für Sie arbeitet.',
  heroDescription: 'Von ambitionierten Ideen zu intelligenten Lösungen. Wir entwickeln KI, die Ihrem Unternehmen hilft, bessere Entscheidungen zu treffen und mit Zuversicht voranzugehen.',
  heroCta: 'Unsere Leistungen',
  heroSecondary: 'Unser Ansatz',
  heroBottom1: 'EIN BISSCHEN MENSCHLICHER.',
  heroBottom2: 'VIEL MEHR MÖGLICHKEITEN.',
  scroll: 'SCROLLEN & ENTDECKEN',
  introNumber: '01 / DIE IDEE',
  introKicker: 'EIN BESSERER WEG NACH VORN',
  introTitle1: 'Große Möglichkeiten.',
  introTitle2: 'Praktisch gemacht.',
  introLead: 'KI ist nicht das Ziel. Sie bringt uns gemeinsam weiter.',
  introBody: 'Wir glauben, dass die beste Technologie menschliches Wissen nicht ersetzt, sondern erweitert. Aigileworks verbindet Strategie, Engineering und eine gesunde Portion Neugier, um KI für Ihr Unternehmen wirklich nutzbar zu machen.',
  introLink: 'Lernen Sie uns kennen',
  expertiseNumber: '02 / EXPERTISE',
  expertiseKicker: 'WAS WIR MITBRINGEN',
  expertiseTitle1: 'Gute Ideen verdienen',
  expertiseTitle2: 'eine starke Umsetzung.',
  expertiseDescription: 'Ob Sie noch am Anfang stehen oder bereit sind loszulegen: Wir machen aus dem Potenzial von KI echten Fortschritt im Alltag.',
  service1Title: 'AI Engineering',
  service1Body: 'Vom ersten Prototyp bis zum produktionsreifen System: Wir entwickeln KI-Lösungen, die zu Ihrem Unternehmen und seinen Abläufen passen.',
  service1Tag1: 'INDIVIDUELLE KI',
  service1Tag2: 'VON DER IDEE ZUR WIRKUNG',
  service2Title: 'Intelligente Entscheidungen',
  service2Body: 'Wir entwickeln teilautonome und autonome Entscheidungssysteme, die komplexe Prozesse klarer und konsistenter machen – mit menschlicher Kontrolle.',
  service2Tag1: 'VERSICHERUNGEN',
  service2Tag2: 'FINANZEN',
  service3Title: 'KI-Beratung',
  service3Body: 'Keine Schlagworte, sondern ein klarer Weg nach vorn. Wir helfen kleinen und mittleren Unternehmen, die richtigen Chancen zu finden und KI einzusetzen.',
  service3Tag1: 'STRATEGIE',
  service3Tag2: 'FÜR DEN MITTELSTAND',
  approachNumber: '03 / UNSER ANSATZ',
  approachKicker: 'BEWUSST EIN BISSCHEN ANDERS',
  approachTitle1: 'Weniger künstlich.',
  approachTitle2: 'Mehr intelligent.',
  approachDescription: 'Die Zukunft entsteht nicht allein durch Technologie. Sie beginnt mit den richtigen Fragen, partnerschaftlicher Zusammenarbeit und einem klaren Ziel.',
  approachCta: 'Lassen Sie uns etwas bewegen',
  step1Title: 'Erst verstehen.',
  step1Body: 'Wir hören zu, stellen Fragen und lernen die eigentliche Herausforderung kennen.',
  step2Title: 'Mit Sinn entwickeln.',
  step2Body: 'Gemeinsam gestalten wir die passende Lösung – praxisnah, verantwortungsvoll und auf Sie zugeschnitten.',
  step3Title: 'Gemeinsam weiterdenken.',
  step3Body: 'Wir lernen, verbessern und helfen Ihrer Lösung, echten Mehrwert im Alltag zu schaffen.',
  contactKicker: 'HIER BEGINNT ETWAS GUTES',
  contactTitle1: 'Eine Herausforderung?',
  contactTitle2: 'Gehen wir sie an.',
  contactBody: 'Eine große Idee, eine kleine Frage oder etwas dazwischen. Wir freuen uns darauf, von Ihnen zu hören.',
  contactCta: 'Gespräch beginnen',
  footerTagline: 'Durchdachte KI. Echte Wirkung.',
  backToTop: 'Zurück nach oben',
  footerNote: 'FÜR EINE MENSCHLICHERE ZUKUNFT',
};

const translatedElements = document.querySelectorAll('[data-i18n]');
const english = Object.fromEntries([...translatedElements].map((element) => [element.dataset.i18n, element.textContent]));
const languageButtons = document.querySelectorAll('[data-language]');

function setLanguage(language) {
  const translations = language === 'de' ? german : english;
  document.documentElement.lang = language;
  translatedElements.forEach((element) => {
    element.textContent = translations[element.dataset.i18n];
  });
  languageButtons.forEach((button) => {
    const active = button.dataset.language === language;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  document.title = language === 'de'
    ? 'Aigileworks — KI, die Unternehmen voranbringt'
    : 'Aigileworks — AI that moves business forward';
}

languageButtons.forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
});

document.querySelector('#year').textContent = new Date().getFullYear();

const progress = document.querySelector('.page-progress');
function updateProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0}%`;
}
window.addEventListener('scroll', updateProgress, { passive: true });
window.addEventListener('resize', updateProgress);
updateProgress();

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  animate('.hero-reveal', {
    opacity: [0, 1],
    translateY: [24, 0],
    duration: 800,
    delay: stagger(110),
    ease: 'out(3)',
  });
  animate('.art-core', {
    scale: [0.85, 1],
    opacity: [0, 1],
    duration: 1400,
    ease: 'out(3)',
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animate(entry.target, {
          opacity: [0, 1],
          translateY: [28, 0],
          duration: 750,
          ease: 'out(3)',
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
}
