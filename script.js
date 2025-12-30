const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");
const startPauseButton = document.getElementById("startPause");
const lapButton = document.getElementById("lap");
const resetButton = document.getElementById("reset");
const timeDisplay = document.getElementById("timeDisplay");
const status = document.getElementById("status");
const dialRing = document.querySelector(".dial-ring");
const presetButtons = document.querySelectorAll(".presets button");
const lapList = document.getElementById("lapList");

let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timerId = null;
let isRunning = false;
let laps = [];

const pad = (value) => String(value).padStart(2, "0");
const formatTime = (value) => {
  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  return `${pad(minutes)}:${pad(seconds)}`;
};

const updateDisplay = () => {
  timeDisplay.textContent = formatTime(remainingSeconds);

  const progress = totalSeconds === 0 ? 0 : remainingSeconds / totalSeconds;
  const degree = Math.max(progress * 360, 0);
  dialRing.style.background = `conic-gradient(var(--sea) ${degree}deg, var(--ring) 0deg)`;
};

const syncInputs = () => {
  minutesInput.value = Math.floor(totalSeconds / 60);
  secondsInput.value = totalSeconds % 60;
};

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const setFromInputs = () => {
  const minutes = clamp(parseInt(minutesInput.value || 0, 10), 0, 180);
  const seconds = clamp(parseInt(secondsInput.value || 0, 10), 0, 59);
  totalSeconds = minutes * 60 + seconds;
  remainingSeconds = totalSeconds;
  status.textContent = totalSeconds === 0 ? "set" : "ready";
  clearLaps();
  updateDisplay();
};

const updateLapButton = () => {
  lapButton.disabled = !isRunning;
};

const clearLaps = () => {
  laps = [];
  lapList.innerHTML = "";
};

const addLap = () => {
  if (!isRunning) return;
  const elapsed = totalSeconds - remainingSeconds;
  const entry = {
    elapsed,
    remaining: remainingSeconds,
  };
  laps.unshift(entry);

  const item = document.createElement("li");
  const index = laps.length;
  item.innerHTML = `<span>Lap ${index}</span><span>${formatTime(entry.elapsed)} / ${formatTime(entry.remaining)}</span>`;
  lapList.prepend(item);
};

const tick = () => {
  if (remainingSeconds <= 0) {
    clearInterval(timerId);
    timerId = null;
    isRunning = false;
    status.textContent = "done";
    startPauseButton.textContent = "再スタート";
    updateLapButton();
    return;
  }

  remainingSeconds -= 1;
  updateDisplay();
};

const toggleTimer = () => {
  if (totalSeconds === 0) {
    status.textContent = "set";
    return;
  }

  if (!isRunning) {
    isRunning = true;
    status.textContent = "running";
    startPauseButton.textContent = "一時停止";
    timerId = setInterval(tick, 1000);
  } else {
    isRunning = false;
    status.textContent = "paused";
    startPauseButton.textContent = "再開";
    clearInterval(timerId);
    timerId = null;
  }
  updateLapButton();
};

const resetTimer = () => {
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  setFromInputs();
  status.textContent = totalSeconds === 0 ? "set" : "ready";
  startPauseButton.textContent = "スタート";
  updateLapButton();
};

minutesInput.addEventListener("change", () => {
  if (isRunning) return;
  setFromInputs();
});

secondsInput.addEventListener("change", () => {
  if (isRunning) return;
  setFromInputs();
});

presetButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (isRunning) return;
    minutesInput.value = button.dataset.min;
    secondsInput.value = button.dataset.sec;
    setFromInputs();
  });
});

startPauseButton.addEventListener("click", toggleTimer);
lapButton.addEventListener("click", addLap);
resetButton.addEventListener("click", resetTimer);

setFromInputs();
updateLapButton();
