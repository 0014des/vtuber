const video = document.getElementById('webcam');
const canvas = document.getElementById('avatarCanvas');
const ctx = canvas.getContext('2d');
const changeBtn = document.getElementById('changeAvatar');

// アバター画像
const avatars = [
  'https://i.imgur.com/WxTnQJP.png', // 1
  'https://i.imgur.com/2RrAqBq.png', // 2
  'https://i.imgur.com/HXQG7vJ.png'  // 3
];
let currentAvatar = 0;
let avatarImg = new Image();
avatarImg.src = avatars[currentAvatar];

// 音量で口パクする変数
let mouthOpen = 0;

// カメラ起動
async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  video.srcObject = stream;

  // 音声解析
  const audioContext = new AudioContext();
  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  source.connect(analyser);
  analyser.fftSize = 256;
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  function checkVolume() {
    analyser.getByteFrequencyData(dataArray);
    const volume = dataArray.reduce((a, b) => a + b) / bufferLength;
    mouthOpen = Math.min(volume / 50, 1); // 0〜1に正規化
    requestAnimationFrame(checkVolume);
  }
  checkVolume();
}

// アバター描画
function drawAvatar() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 顔ベース
  ctx.drawImage(avatarImg, 0, 0, canvas.width, canvas.height);

  // 口パク（単純に赤い四角で口開閉表現）
  const mouthHeight = 20 + mouthOpen * 20;
  ctx.fillStyle = 'red';
  ctx.fillRect(canvas.width / 2 - 20, canvas.height - 80, 40, mouthHeight);

  requestAnimationFrame(drawAvatar);
}

// アバター切替
changeBtn.addEventListener('click', () => {
  currentAvatar = (currentAvatar + 1) % avatars.length;
  avatarImg.src = avatars[currentAvatar];
});

// 初期化
startCamera();
drawAvatar();
