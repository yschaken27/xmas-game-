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

// TV reveal: "time's up!" – a boom, then a bright bell chord with sleigh-bell shine.
function playReveal() {
  if (!canPlay()) return;
  noise(0, 0.3, 0.5);                       // boom
  tone(110, 0, 0.35, 'sine', 0.4, 55);      // deep drop under the boom
  [784, 988, 1175, 1568].forEach((note, i) => tone(note, 0.08 + i * 0.06, 1.2, 'triangle', 0.18)); // G B D G
  noise(0.08, 0.6, 0.12, 'highpass', 7000); // shine
}

// TV reveal: a soft rising "whoosh" while the answer bars grow.
function playWhoosh() {
  if (!canPlay()) return;
  tone(200, 0, 0.8, 'sine', 0.15, 900);
  noise(0, 0.8, 0.08, 'bandpass', 1500);
}

// TV podium: a fanfare for the winner (C E G, then a big C chord).
function playFanfare() {
  if (!canPlay()) return;
  playCrash();
  [523, 659, 784].forEach((note, i) => tone(note, i * 0.15, 0.3, 'triangle', 0.3));
  for (const note of [523, 659, 784, 1047]) tone(note, 0.45, 1.6, 'triangle', 0.22);
}

// ---------- Built-in music (played when the admin didn't choose a file) ----------
// A tiny music player. A song is written as notes on a grid of "steps"
// (1 step = an eighth note). A scheduler looks a little ahead every 50 ms and
// tells the audio system exactly when each note must start, so the rhythm
// stays steady even if the page is busy for a moment.

// 'E5' → frequency in Hz. A4 = 440 Hz; every semitone multiplies by 2^(1/12).
const NOTE_INDEX = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
function frequency(note) {
  const letter = note[0];
  const sharp = note[1] === '#' ? 1 : 0;
  const octave = Number(note.slice(sharp ? 2 : 1));
  const semitones = NOTE_INDEX[letter] + sharp + (octave - 4) * 12;
  return 440 * Math.pow(2, semitones / 12);
}

// Turn "E5:2 E5:2 E5:4 -:2" into [{ note, steps }]; '-' is a rest.
function parseNotes(text) {
  return text.trim().split(/\s+/).map((part) => {
    const [note, steps] = part.split(':');
    return { note: note === '-' ? null : note, steps: Number(steps) };
  });
}

// Lobby: "Jingle Bells" (James Lord Pierpont, 1857 – free for everyone) in C.
const JINGLE_MELODY =
  'E5:2 E5:2 E5:4  E5:2 E5:2 E5:4  E5:2 G5:2 C5:3 D5:1  E5:8 ' +
  'F5:2 F5:2 F5:3 F5:1  F5:2 E5:2 E5:2 E5:1 E5:1  E5:2 D5:2 D5:2 E5:2  D5:4 G5:4 ' +
  'E5:2 E5:2 E5:4  E5:2 E5:2 E5:4  E5:2 G5:2 C5:3 D5:1  E5:8 ' +
  'F5:2 F5:2 F5:2 F5:2  F5:2 E5:2 E5:2 E5:1 E5:1  G5:2 G5:2 F5:2 D5:2  C5:8';
// One chord per bar; the bass plays root – fifth – root – fifth.
const JINGLE_CHORDS = ['C', 'C', 'C', 'C', 'F', 'C', 'D', 'G', 'C', 'C', 'C', 'C', 'F', 'C', 'G', 'C'];
const BASS_NOTES = { C: ['C3', 'G3'], F: ['F3', 'C4'], G: ['G2', 'D3'], D: ['D3', 'A3'],
                     A: ['A2', 'E3'], E: ['E2', 'B2'] };

function bassLine(chords, pattern) {
  return chords.map((chord) => pattern.map((which) => BASS_NOTES[chord][which] + ':' + (8 / pattern.length)).join(' ')).join(' ');
}

const SONGS = {
  lobby: {
    secondsPerStep: 60 / 150 / 2, // 150 beats per minute, 2 steps per beat
    length: 16 * 8,
    tracks: [
      { instrument: 'bell', notes: parseNotes(JINGLE_MELODY) },
      { instrument: 'bass', notes: parseNotes(bassLine(JINGLE_CHORDS, [0, 1, 0, 1])) },
    ],
    sleighBells: true,
  },
  // Question: our own tense loop in A minor. A bass that runs on every eighth
  // note, a drum on every beat, sleigh bells, and a music-box melody that
  // climbs and hangs on a high note, like waiting for an answer.
  question: {
    secondsPerStep: 60 / 140 / 2,
    length: 8 * 8,
    tracks: [
      { instrument: 'bell', notes: parseNotes(
        'A5:2 C6:2 E6:2 C6:2  B5:6 -:2  ' +
        'A5:2 C6:2 F6:2 C6:2  E6:6 -:2  ' +
        'B5:2 D6:2 G6:2 D6:2  C6:6 -:2  ' +
        'G#5:2 B5:2 E6:2 B5:2  E6:8') },
      { instrument: 'pluck', notes: parseNotes(
        bassLine(['A', 'A', 'F', 'F', 'G', 'G', 'E', 'E'], [0, 0, 1, 0, 0, 0, 1, 0])) },
    ],
    sleighBells: true,
    drum: true,
  },
};

let musicGain = null;      // one volume knob for all built-in music
let musicTimer = null;     // the scheduler's setInterval
let musicNotes = null;     // the current song as a flat list of { start, steps, note, instrument }

// One note of the built-in music, on the music volume knob.
function musicNote(instrument, note, time, seconds) {
  const out = musicGain;
  const play = (type, freq, volume, length, slideTo) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, time);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, time + length);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.exponentialRampToValueAtTime(volume, time + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(gain).connect(out);
    oscillator.start(time);
    oscillator.stop(time + length + 0.05);
  };
  if (instrument === 'bell') {        // music box: a bell tone + a soft "shine" an octave up
    play('triangle', frequency(note), 0.22, Math.max(0.5, seconds * 1.5));
    play('sine', frequency(note) * 2, 0.06, 0.4);
  } else if (instrument === 'bass') { // warm, a bit longer
    play('triangle', frequency(note), 0.28, seconds * 0.9);
  } else if (instrument === 'pluck') { // short and buzzy: makes it tense
    play('square', frequency(note), 0.07, seconds * 0.7);
    play('triangle', frequency(note), 0.15, seconds * 0.7);
  } else if (instrument === 'drum') {
    play('sine', 140, 0.35, 0.18, 45);
  }
}

function sleighBell(time, volume) {
  const source = audioContext.createBufferSource();
  if (!noiseBuffer) noise(0, 0.001, 0.0001); // makes the noise buffer once
  source.buffer = noiseBuffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.08);
  source.connect(filter).connect(gain).connect(musicGain);
  source.start(time, Math.random() * 0.5); // a random bit of noise each time
  source.stop(time + 0.1);
}

// Start a built-in song (looping) from the beginning; stops any other one.
function startBuiltInMusic(name) {
  stopBuiltInMusic();
  if (!audioContext) return;
  const song = SONGS[name];
  if (!musicGain) {
    musicGain = audioContext.createGain();
    musicGain.connect(audioContext.destination);
  }
  // Flatten all tracks into one list of notes with their start step.
  musicNotes = [];
  for (const track of song.tracks) {
    let step = 0;
    for (const { note, steps } of track.notes) {
      if (note) musicNotes.push({ start: step, steps, note, instrument: track.instrument });
      step += steps;
    }
  }
  let nextStep = 0;
  let nextTime = audioContext.currentTime + 0.1;
  musicTimer = setInterval(() => {
    // Schedule every step that starts in the next 0.2 s.
    while (nextTime < audioContext.currentTime + 0.2) {
      const step = nextStep % song.length;
      for (const n of musicNotes) {
        if (n.start === step) musicNote(n.instrument, n.note, nextTime, n.steps * song.secondsPerStep);
      }
      if (song.sleighBells) sleighBell(nextTime, step % 2 ? 0.05 : 0.025);
      if (song.drum && step % 2 === 0) musicNote('drum', null, nextTime, 0.2);
      nextStep++;
      nextTime += song.secondsPerStep;
    }
  }, 50);
}

function stopBuiltInMusic() {
  clearInterval(musicTimer);
  musicTimer = null;
}

// 1 = normal, lower = softer (the TV makes it softer in the last 5 seconds).
function setBuiltInMusicVolume(volume) {
  if (musicGain) musicGain.gain.value = volume;
}
