// Sound effects (step 17), used by the TV (host.js) and the phones (play.js).
//
// No sound files: the browser MAKES these sounds itself with the Web Audio API.
// An "oscillator" is a tone generator (like one key on a keyboard): we tell it
// which pitch (frequency in Hz), when to start and when to stop. A "gain" is a
// volume knob; turning it down quickly after the start makes a "ping" instead
// of a long beep.
//
// Browsers only allow sound after the person has tapped or clicked the page
// once. So we create the audio system straight away, and "unlock" it on the
// first tap (on a phone that's the Join button).

let audioContext = null;
let soundOn = localStorage.getItem('soundOn') !== 'off'; // the TV's 🔊 button

function startAudio() {
  const AudioSystem = window.AudioContext || window.webkitAudioContext; // webkit = older iPhones
  if (!audioContext && AudioSystem) audioContext = new AudioSystem();
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
}
startAudio();
for (const kind of ['pointerdown', 'touchend', 'click', 'keydown']) {
  document.addEventListener(kind, startAudio, { passive: true });
}

// True when the browser is still blocking sound (nobody has tapped yet).
function soundIsBlocked() {
  return !audioContext || audioContext.state !== 'running';
}

function canPlay() {
  return soundOn && audioContext && audioContext.state === 'running';
}

// One tone. start/duration in seconds from now; slideTo makes the pitch slide.
function tone(frequency, start, duration, type = 'sine', volume = 0.3, slideTo = null) {
  const t = audioContext.currentTime + start;
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type; // 'sine' = soft, 'triangle' = bell-ish, 'square'/'sawtooth' = buzzy
  oscillator.frequency.setValueAtTime(frequency, t);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01); // quickly loud…
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration); // …then fade out
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start(t);
  oscillator.stop(t + duration + 0.05);
}

// A short burst of "noise" (random sound, like a drum or a cymbal).
let noiseBuffer = null;
function noise(start, duration, volume, filterType = 'lowpass', filterFrequency = 1200) {
  if (!noiseBuffer) {
    // One second of random numbers between -1 and 1, made once and reused.
    noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate, audioContext.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = audioContext.currentTime + start;
  const source = audioContext.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = audioContext.createBiquadFilter(); // lowpass = drum, highpass = cymbal
  filter.type = filterType;
  filter.frequency.value = filterFrequency;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  source.connect(filter).connect(gain).connect(audioContext.destination);
  source.start(t);
  source.stop(t + duration + 0.05);
}

// ---------- The sounds ----------

// TV: one tick per second in the last 5 seconds (the last one higher).
function playTick(isLast) {
  if (!canPlay()) return;
  tone(isLast ? 1320 : 990, 0, 0.09, 'square', 0.12);
}

// Phone: a new question appears (two little bells).
function playNewQuestion() {
  if (!canPlay()) return;
  tone(880, 0, 0.35, 'triangle', 0.3);
  tone(1320, 0.12, 0.5, 'triangle', 0.3);
}

// Phone: right answer (three rising notes: C, E, G).
function playCorrect() {
  if (!canPlay()) return;
  tone(523, 0, 0.25, 'triangle', 0.35);
  tone(659, 0.1, 0.25, 'triangle', 0.35);
  tone(784, 0.2, 0.6, 'triangle', 0.35);
}

// Phone: wrong answer or too late (a low "bwaaa" that slides down).
function playWrong() {
  if (!canPlay()) return;
  tone(330, 0, 0.5, 'sawtooth', 0.12, 140);
}

// TV podium: a drumroll that gets louder, `seconds` long.
function playDrumroll(seconds) {
  if (!canPlay()) return;
  for (let t = 0; t < seconds; t += 0.045) {
    noise(t, 0.04, 0.1 + 0.35 * (t / seconds));
  }
}

// TV podium: a cymbal crash when a place is revealed.
function playCrash() {
  if (!canPlay()) return;
  noise(0, 1.2, 0.35, 'highpass', 5000);
  noise(0, 0.25, 0.5); // with a "boom"
}

// TV podium: a fanfare for the winner (C E G, then a big C chord).
function playFanfare() {
  if (!canPlay()) return;
  playCrash();
  [523, 659, 784].forEach((note, i) => tone(note, i * 0.15, 0.3, 'triangle', 0.3));
  for (const note of [523, 659, 784, 1047]) tone(note, 0.45, 1.6, 'triangle', 0.22);
}
