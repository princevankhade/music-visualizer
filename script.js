const audioFile = document.getElementById('audioFile');
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

let audioContext;
let analyzer;
let source;
let dataArray;
let bufferLength;

audioFile.addEventListener('change', function() {
  const file = this.files[0];
  if (!file) return;

  if (audioContext) audioContext.close();

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  analyzer = audioContext.createAnalyser();

  const reader = new FileReader();
  reader.readAsArrayBuffer(file);

  reader.onload = function(e) {
    audioContext.decodeAudioData(e.target.result, function(buffer) {
      const audio = new Audio();
      audio.src = URL.createObjectURL(file);
      audio.crossOrigin = "anonymous";
      audio.loop = true;
      audio.play();

      source = audioContext.createMediaElementSource(audio);
      source.connect(analyzer);
      analyzer.connect(audioContext.destination);

      analyzer.fftSize = 256;
      bufferLength = analyzer.frequencyBinCount;
      dataArray = new Uint8Array(bufferLength);

      draw();
    });
  };
});

function draw() {
  requestAnimationFrame(draw);

  analyzer.getByteFrequencyData(dataArray);

  // Background
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Thick square outline
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'white';
  ctx.strokeRect(0, 0, canvas.width, canvas.height);

  const barWidth = (canvas.width / bufferLength) * 2.5;
  let x = 0;

  for (let i = 0; i < bufferLength; i++) {
    let barHeight = dataArray[i];

    // Boost bass, mids, treble separately
    if (i < 10) {
      barHeight *= 2.5; // Bass boost
    } else if (i < 30) {
      barHeight *= 1.5; // Mids boost
    } else {
      barHeight *= 1;   // Treble normal
    }

    // Alternate blue and red bars
    const color = (i % 2 === 0) 
      ? `rgb(0,0,${barHeight + 100})`   // Blue
      : `rgb(${barHeight + 100},0,0)`;  // Red

    ctx.fillStyle = color;
    ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

    x += barWidth + 1;
  }
}

