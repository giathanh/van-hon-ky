// Giữ main.js là script thường để có thể mở index.html trực tiếp qua file://.
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js')
  .then(startGame)
  .catch((error) => {
    console.error(error);
    document.getElementById('log').textContent = 'Không thể khởi động game. Hãy kiểm tra kết nối mạng và hỗ trợ WebGL.';
  });

function startGame(THREE) {
  // --- 1. KHỞI TẠO KHÔNG GIAN 3D ---
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1e293b');
  scene.fog = new THREE.Fog('#1e293b', 10, 40);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 8, 12);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  document.body.appendChild(renderer.domElement);

  // Ánh sáng
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff4d6, 1.2);
  dirLight.position.set(8, 15, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Mặt đất (Sân tông môn)
  const groundGeo = new THREE.PlaneGeometry(40, 40);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9 });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(40, 40, 0x475569, 0x475569);
  scene.add(grid);

  // --- 2. TẠO NHÂN VẬT 2.5D (SPRITE) ---
  // Tạo texture tạm bằng Canvas 2D (sau này bạn thay bằng TextureLoader('nhanvat.png'))
  function createCharacterTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    // Áo đạo bào
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(64, 48); ctx.lineTo(28, 120); ctx.lineTo(100, 120);
    ctx.closePath(); ctx.fill();
    // Đầu
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(64, 34, 18, 0, Math.PI * 2); ctx.fill();
    // Tóc búi
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(64, 24, 18, Math.PI, 0); ctx.fill();
    ctx.fillRect(56, 8, 16, 12);
    return new THREE.CanvasTexture(c);
  }

  const playerMat = new THREE.SpriteMaterial({ map: createCharacterTexture() });
  const player = new THREE.Sprite(playerMat);
  player.scale.set(2, 2, 1);
  player.position.set(0, 1, 0);
  scene.add(player);

  // Vòng tròn hào quang dưới chân (tạo hiệu ứng khi tọa thiền)
  const auraGeo = new THREE.RingGeometry(0.8, 1.2, 32);
  const auraMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  scene.add(aura);

  // --- 3. TẠO LINH THẠCH (VẬT PHẨM THU THẬP) ---
  const orbs = [];
  const orbGeo = new THREE.OctahedronGeometry(0.4);
  const orbMat = new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x059669, emissiveIntensity: 0.6 });

  function spawnOrb() {
    const orb = new THREE.Mesh(orbGeo, orbMat);
    orb.position.set((Math.random() - 0.5) * 20, 0.8, (Math.random() - 0.5) * 20);
    scene.add(orb);
    orbs.push(orb);
  }
  for (let i = 0; i < 6; i++) spawnOrb();

  // --- 4. TRẠNG THÁI GAME (TU TIÊN) ---
  const REALMS = [
    { name: 'Phàm Nhân', maxTuVi: 100 },
    { name: 'Luyện Khí Tầng 1', maxTuVi: 250 },
    { name: 'Luyện Khí Tầng 2', maxTuVi: 500 },
    { name: 'Trúc Cơ Kỳ', maxTuVi: 1000 },
    { name: 'Kim Đan Kỳ', maxTuVi: 2500 },
  ];

  const state = {
    realmIndex: 0,
    tuVi: 0,
  };

  const keys = {};
  window.addEventListener('keydown', (e) => (keys[e.code] = true));
  window.addEventListener('keyup', (e) => (keys[e.code] = false));

  const uiRealm = document.getElementById('realm-name');
  const uiTuViText = document.getElementById('tuvi-text');
  const uiTuViBar = document.getElementById('tuvi-bar');
  const btnBreak = document.getElementById('btn-breakthrough');
  const uiLog = document.getElementById('log');

  function updateHUD() {
    const current = REALMS[state.realmIndex];
    uiRealm.textContent = current.name;
    uiTuViText.textContent = `${Math.floor(state.tuVi)} / ${current.maxTuVi}`;
    const pct = Math.min(100, (state.tuVi / current.maxTuVi) * 100);
    uiTuViBar.style.width = `${pct}%`;

    const canBreak = state.tuVi >= current.maxTuVi && state.realmIndex < REALMS.length - 1;
    btnBreak.disabled = !canBreak;
  }

  btnBreak.addEventListener('click', () => {
    const current = REALMS[state.realmIndex];
    if (state.tuVi >= current.maxTuVi && state.realmIndex < REALMS.length - 1) {
      state.tuVi -= current.maxTuVi;
      state.realmIndex++;
      uiLog.textContent = `Đột phá thành công lên cảnh giới ${REALMS[state.realmIndex].name}!`;
      updateHUD();
    }
  });

  // --- 5. GAME LOOP ---
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    // Di chuyển nhân vật
    const speed = 6 * dt;
    const isMeditating = !!keys['KeyE'];

    if (!isMeditating) {
      if (keys['KeyW'] || keys['ArrowUp']) player.position.z -= speed;
      if (keys['KeyS'] || keys['ArrowDown']) player.position.z += speed;
      if (keys['KeyA'] || keys['ArrowLeft']) player.position.x -= speed;
      if (keys['KeyD'] || keys['ArrowRight']) player.position.x += speed;
      auraMat.opacity = 0;
    } else {
      // Tọa thiền tụ khí
      state.tuVi += 25 * dt;
      auraMat.opacity = 0.6 + Math.sin(elapsed * 6) * 0.3;
      aura.rotation.z += dt * 2;
      updateHUD();
    }

    aura.position.x = player.position.x;
    aura.position.z = player.position.z;

    // Camera đi theo nhân vật mượt mà
    camera.position.x += (player.position.x - camera.position.x) * 0.08;
    camera.position.z += (player.position.z + 10 - camera.position.z) * 0.08;
    camera.lookAt(player.position.x, 1, player.position.z);

    // Xoay linh thạch và kiểm tra va chạm
    for (let i = orbs.length - 1; i >= 0; i--) {
      const orb = orbs[i];
      orb.rotation.y += dt * 2;
      orb.position.y = 0.8 + Math.sin(elapsed * 3 + i) * 0.2;

      const dist = player.position.distanceTo(orb.position);
      if (dist < 1.5) {
        scene.remove(orb);
        orbs.splice(i, 1);
        state.tuVi += 40;
        uiLog.textContent = 'Hấp thụ Linh Thạch (+40 Tu vi)';
        updateHUD();
        spawnOrb();
      }
    }

    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  updateHUD();
  animate();
}
