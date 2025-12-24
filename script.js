const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let cities = [];
let bestDistance = null;
let bestOrder = null;

const cityCountEl = document.getElementById('cityCount');
const bestDistanceEl = document.getElementById('bestDistance');

// Fun labels for cities
const cityNamesPool = [
  'Delhi', 'Mumbai', 'Kolkata', 'Chandigarh', 'Ludhiana',
  'Paris', 'London', 'Berlin', 'Rome', 'Madrid',
  'New York', 'Tokyo', 'Sydney', 'Dubai', 'Singapore'
];

function updateStats() {
  cityCountEl.textContent = cities.length.toString();
  bestDistanceEl.textContent =
    bestDistance == null ? '–' : bestDistance.toFixed(1);
}

canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const label = cityNamesPool[cities.length % cityNamesPool.length];
  cities.push({ x, y, label });
  bestDistance = null;
  bestOrder = null;
  draw();
  updateStats();
});

canvas.addEventListener('dblclick', () => {
  // Quick remove last city
  cities.pop();
  bestDistance = null;
  bestOrder = null;
  draw();
  updateStats();
});

function clearCities() {
  cities = [];
  bestDistance = null;
  bestOrder = null;
  draw();
  updateStats();
}

function draw(showBest = true) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw best path if available
  if (showBest && bestOrder && bestOrder.length > 1) {
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    const start = cities[bestOrder[0]];
    ctx.moveTo(start.x, start.y);
    for (let i = 1; i < bestOrder.length; i++) {
      const city = cities[bestOrder[i]];
      ctx.lineTo(city.x, city.y);
    }
    ctx.lineTo(start.x, start.y);
    ctx.stroke();
  }

  // Draw cities
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.font = '11px Poppins, system-ui, sans-serif';
  ctx.textBaseline = 'middle';

  cities.forEach((city, index) => {
    ctx.beginPath();
    ctx.arc(city.x, city.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const label = city.label ?? 'City ' + (index + 1);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillText(label, city.x + 9, city.y);
    ctx.fillStyle = '#38bdf8';
  });
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function totalDistance(order) {
  if (order.length < 2) return 0;
  let dist = 0;
  for (let i = 0; i < order.length - 1; i++) {
    dist += distance(cities[order[i]], cities[order[i + 1]]);
  }
  dist += distance(cities[order[order.length - 1]], cities[order[0]]);
  return dist;
}

// Heap's algorithm permutations
function* permute(arr, n = arr.length) {
  if (n <= 1) {
    yield arr.slice();
  } else {
    for (let i = 0; i < n; i++) {
      yield* permute(arr, n - 1);
      const j = n % 2 ? 0 : i;
      [arr[n - 1], arr[j]] = [arr[j], arr[n - 1]];
    }
  }
}

function drawPath(order) {
  bestOrder = order.slice();
  draw(true);
}

async function solveTSP() {
  if (cities.length < 2) {
    alert('Add at least 2 cities to compute a tour.');
    return;
  }
  if (cities.length > 9) {
    if (!confirm('More than 9 cities will be extremely slow with brute‑force. Continue anyway?')) {
      return;
    }
  }

  let order = [...Array(cities.length).keys()];
  let minOrder = order.slice();
  let minDist = totalDistance(order);

  bestDistance = minDist;
  drawPath(minOrder);
  updateStats();

  const permGen = permute(order);
  let steps = 0;

  for (const perm of permGen) {
    const dist = totalDistance(perm);
    if (dist < minDist) {
      minDist = dist;
      minOrder = perm.slice();
      bestDistance = minDist;
      drawPath(minOrder);
      updateStats();
    }
    steps++;
    if (steps % 50 === 0) {
      await new Promise((r) => setTimeout(r, 0)); // keep UI responsive
    }
  }

  alert(`Shortest tour distance: ${minDist.toFixed(2)} (in canvas units)`);
}

// Random tour for visualization
function shuffleOrder() {
  if (cities.length < 2) return;
  const order = [...Array(cities.length).keys()];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  bestOrder = order;
  bestDistance = totalDistance(order);
  draw(true);
  updateStats();
}

// Preset layouts (India, Europe, etc.)
function loadPreset(name) {
  const w = canvas.width;
  const h = canvas.height;

  const presets = {
    india: [
      { name: 'Delhi', x: 0.25 * w, y: 0.18 * h },
      { name: 'Mumbai', x: 0.18 * w, y: 0.64 * h },
      { name: 'Ludhiana', x: 0.3 * w, y: 0.3 * h },
      { name: 'Kolkata', x: 0.7 * w, y: 0.32 * h },
      { name: 'Chennai', x: 0.65 * w, y: 0.7 * h },
      { name: 'Jaipur', x: 0.22 * w, y: 0.32 * h }
    ],
    europe: [
      { name: 'London', x: 0.32 * w, y: 0.18 * h },
      { name: 'Paris', x: 0.38 * w, y: 0.28 * h },
      { name: 'Berlin', x: 0.6 * w, y: 0.22 * h },
      { name: 'Rome', x: 0.56 * w, y: 0.55 * h },
      { name: 'Madrid', x: 0.24 * w, y: 0.54 * h }
    ],
    triangle: [
      { name: 'A', x: 0.25 * w, y: 0.7 * h },
      { name: 'B', x: 0.75 * w, y: 0.7 * h },
      { name: 'C', x: 0.5 * w, y: 0.22 * h }
    ],
    grid: [
      { name: 'P1', x: 0.25 * w, y: 0.25 * h },
      { name: 'P2', x: 0.5 * w, y: 0.25 * h },
      { name: 'P3', x: 0.75 * w, y: 0.25 * h },
      { name: 'P4', x: 0.25 * w, y: 0.5 * h },
      { name: 'P5', x: 0.5 * w, y: 0.5 * h },
      { name: 'P6', x: 0.75 * w, y: 0.5 * h },
      { name: 'P7', x: 0.25 * w, y: 0.75 * h },
      { name: 'P8', x: 0.5 * w, y: 0.75 * h },
      { name: 'P9', x: 0.75 * w, y: 0.75 * h }
    ]
  };

  const preset = presets[name];
  if (!preset) return;

  cities = preset.map((c) => ({ x: c.x, y: c.y, label: c.name }));
  bestDistance = null;
  bestOrder = null;
  draw();
  updateStats();

  document.querySelectorAll('.chip').forEach((chip) => chip.classList.remove('active'));
  const label = {
    india: 'India tour',
    europe: 'Europe loop',
    triangle: 'Triangle demo',
    grid: 'Grid cities'
  }[name];

  document.querySelectorAll('.chip').forEach((chip) => {
    if (chip.textContent.trim() === label) {
      chip.classList.add('active');
    }
  });
}

// Initial draw
draw();
updateStats();