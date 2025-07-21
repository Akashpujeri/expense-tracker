// vibrate.js
function vibrateSuccess() {
    if ("vibrate" in navigator) {
        navigator.vibrate([100, 50, 100]); // Two short pulses
    }
}

function vibrateError() {
    if ("vibrate" in navigator) {
        navigator.vibrate([300]); // One long buzz
    }
}

function vibrateTap() {
    if ("vibrate" in navigator) {
        navigator.vibrate(50); // Simple tap
    }
}
