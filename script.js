const audio = document.querySelector('audio');
const playButton = document.querySelector('.play-button');
const progress = document.querySelector('.progress');
const elapsed = document.querySelector('#elapsed');
const duration = document.querySelector('#duration');
const title = document.querySelector('#trackTitle');
const artist = document.querySelector('#trackArtist');
const player = document.querySelector('.player-card');
const playlist = document.querySelector('.playlist');
const playlistItems = [...document.querySelectorAll('.playlist li')];
let currentIndex = 0;

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds)) return '—';
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
};

function togglePlayback() {
  if (audio.paused) audio.play();
  else audio.pause();
}

function setTrack(index) {
  currentIndex = (index + playlistItems.length) % playlistItems.length;
  const item = playlistItems[currentIndex];
  title.textContent = item.dataset.title;
  artist.textContent = item.dataset.artist;
  playlistItems.forEach((track, i) => track.classList.toggle('selected', i === currentIndex));
  if (item.dataset.src) {
    audio.src = item.dataset.src;
    audio.load();
    audio.play();
  } else {
    audio.pause();
  }
}

playButton.addEventListener('click', togglePlayback);
audio.addEventListener('play', () => { player.classList.add('playing'); playButton.setAttribute('aria-label', 'Pause'); playButton.setAttribute('aria-pressed', 'true'); });
audio.addEventListener('pause', () => { player.classList.remove('playing'); playButton.setAttribute('aria-label', 'Play'); playButton.setAttribute('aria-pressed', 'false'); });
audio.addEventListener('loadedmetadata', () => { duration.textContent = formatTime(audio.duration); });
audio.addEventListener('timeupdate', () => { progress.value = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0; elapsed.textContent = formatTime(audio.currentTime); });
audio.addEventListener('ended', () => setTrack(currentIndex + 1));
progress.addEventListener('input', () => { if (audio.duration) audio.currentTime = audio.duration * progress.value / 100; });
document.querySelector('.previous').addEventListener('click', () => setTrack(currentIndex - 1));
document.querySelector('.next').addEventListener('click', () => setTrack(currentIndex + 1));
document.querySelector('.sound-toggle').addEventListener('click', () => { audio.muted = !audio.muted; });
document.querySelector('.scroll-cue').addEventListener('click', () => document.querySelector('.story-section').scrollIntoView({ behavior: 'smooth' }));
document.querySelector('.menu-button').addEventListener('click', () => playlist.classList.add('open'));
document.querySelector('.playlist-heading button').addEventListener('click', () => playlist.classList.remove('open'));
playlistItems.forEach((item, index) => item.addEventListener('click', () => { setTrack(index); playlist.classList.remove('open'); }));
document.querySelector('.round-link').addEventListener('click', () => playlist.classList.add('open'));
document.querySelectorAll('.feature-card button').forEach((button) => button.addEventListener('click', () => {
  document.querySelector('#listen').scrollIntoView({ behavior: 'smooth', block: 'center' });
  audio.play();
}));

document.querySelector('.listen-live').addEventListener('click', () => {
  document.querySelector('#listen').scrollIntoView({ behavior: 'smooth', block: 'center' });
  audio.play();
});

document.querySelectorAll('.feature-card').forEach((card) => card.addEventListener('click', (event) => {
  if (event.target.closest('button')) return;
  document.querySelector('#listen').scrollIntoView({ behavior: 'smooth', block: 'center' });
}));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.16 });
document.querySelectorAll('.reveal').forEach((section) => revealObserver.observe(section));

const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
if (canHover) {
  const shell = document.querySelector('.site-shell');
  const hero = document.querySelector('.hero');
  const heroCopy = document.querySelector('.hero-copy');
  const liveNote = document.querySelector('.live-note');
  const cursorGlow = document.querySelector('.cursor-glow');

  shell.addEventListener('pointermove', (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });

  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 10;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 10;
    heroCopy.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    liveNote.style.transform = `translate3d(${-x * 0.75}px, ${-y * 0.75}px, 0)`;
  });

  hero.addEventListener('pointerleave', () => {
    heroCopy.style.transform = '';
    liveNote.style.transform = '';
  });

  document.querySelectorAll('.round-link, .play-button, .card-top button, .listen-live').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left - bounds.width / 2) * 0.16;
      const y = (event.clientY - bounds.top - bounds.height / 2) * 0.16;
      button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });
}
