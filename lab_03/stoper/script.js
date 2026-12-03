const display = document.getElementById("display");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const resetBtn = document.getElementById("resetBtn");

let elapsedSeconds = 0;
let intervalId = null;

function formatTime(totalSeconds) {
    if (totalSeconds < 60) {
        return `${totalSeconds}s`;
    }
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}min ${seconds}s`;
}

function updateDisplay() {
    display.textContent = formatTime(elapsedSeconds);
}

startBtn.addEventListener("click", () => {
    if (intervalId !== null) return;
    intervalId = setInterval(() => {
        elapsedSeconds += 1;
        updateDisplay();
    }, 1000);
});

stopBtn.addEventListener("click", () => {
    clearInterval(intervalId);
    intervalId = null;
});

resetBtn.addEventListener("click", () => {
    clearInterval(intervalId);
    intervalId = null;
    elapsedSeconds = 0;
    updateDisplay();
});