const torchBtn = document.getElementById('torchBtn');
const statusText = document.getElementById('status');
const errorText = document.getElementById('error');
const label = torchBtn.querySelector('.label');
let stream = null, track = null, isOn = false;

if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    errorText.textContent = '❌ Camera API not supported';
    torchBtn.disabled = true;
}

torchBtn.addEventListener('click', async () => {
    errorText.textContent = '';
    try { isOn ? await turnOff() : await turnOn(); }
    catch (err) { errorText.textContent = '❌ ' + err.message; }
});

async function turnOn() {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    track = stream.getVideoTracks()[0];
    const caps = track.getCapabilities();
    if (!caps.torch) {
        stream.getTracks().forEach(t => t.stop());
        throw new Error('Torch not supported on this device');
    }
    await track.applyConstraints({ advanced: [{ torch: true }] });
    isOn = true;
    torchBtn.classList.add('on');
    document.body.classList.add('on');
    label.textContent = 'Turn OFF';
    statusText.textContent = 'Status: ON 🔥';
    statusText.classList.add('on');
}

async function turnOff() {
    if (track) await track.applyConstraints({ advanced: [{ torch: false }] });
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; track = null; }
    isOn = false;
    torchBtn.classList.remove('on');
    document.body.classList.remove('on');
    label.textContent = 'Turn ON';
    statusText.textContent = 'Status: OFF';
    statusText.classList.remove('on');
}
