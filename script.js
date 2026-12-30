const torchBtn = document.getElementById('torchBtn');
const statusText = document.getElementById('status');
const errorText = document.getElementById('error');
const label = torchBtn.querySelector('.label');

let stream = null;
let track = null;
let isOn = false;

// Check browser support
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    errorText.textContent = '❌ Camera API not supported on this browser';
    torchBtn.disabled = true;
}

torchBtn.addEventListener('click', async () => {
    errorText.textContent = '';

    try {
        if (!isOn) {
            await turnOn();
        } else {
            await turnOff();
        }
    } catch (err) {
        errorText.textContent = '❌ ' + err.message;
        console.error(err);
    }
});

async function turnOn() {
    // Request rear camera
    stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
    });

    track = stream.getVideoTracks()[0];

    // Check torch support
    const capabilities = track.getCapabilities();
    if (!capabilities.torch) {
        stream.getTracks().forEach(t => t.stop());
        throw new Error('Torch not supported on this device');
    }

    // Turn torch ON
    await track.applyConstraints({
        advanced: [{ torch: true }]
    });

    isOn = true;
    torchBtn.classList.add('on');
    document.body.classList.add('on');
    label.textContent = 'Turn OFF';
    statusText.textContent = 'Status: ON 🔥';
    statusText.classList.add('on');
}

async function turnOff() {
    if (track) {
        await track.applyConstraints({
            advanced: [{ torch: false }]
        });
    }

    if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
        track = null;
    }

    isOn = false;
    torchBtn.classList.remove('on');
    document.body.classList.remove('on');
    label.textContent = 'Turn ON';
    statusText.textContent = 'Status: OFF';
    statusText.classList.remove('on');
}
