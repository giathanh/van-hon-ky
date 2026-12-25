import Phaser from 'phaser';
import { Client, Room, Callbacks } from '@colyseus/sdk';
import { groundColour, makeTextures, themeOf } from './sprites';
import { logReport, me as loadMe, mountPanel, runAction, type Ask, type Report } from './panel';
import { mountHud, weaponIcons } from './hud';
import { KEY_ACTIONS, byDevice } from './keys';
import { HeldKeys } from './held-keys';
import { WalkTarget, clampToWalk, isWalkClick, pageToMap } from './walk-target';
import { spreadTags, type Memory, type Tag } from './labels';
import { monsterScale, monsterTexKey } from './monster-tex';
import { artUrl } from './repo-art';
import { Atlases, COMMON } from './atlas';
import { atlasOfMap, dress } from './region';
import { bodyPlan, castFrameAllowed, needsRepaint } from './pose-guard';
import { Animator, GOLD, type Act, type Chore } from './animator';
import { BOSS_SLOW, clipMs, type Pose } from './poses';
import { composeFrame } from './dressing';
import { dressedKey, plainFrame, readDressed, wingsFor, type Dir } from './wardrobe';
import { figureCode, isRare, itemsOf, parseLook } from '../server/fashion-rules';
import { WorldLighting, type Actor, type Pond } from './lighting';
import { SEASON_DRIFT } from './daylight';
import { VillageView, type Body } from './village-view';
import { WEATHER_TINT, WeatherView } from './weather-view';
import { WorldTime } from './world-time';
import { WEATHER_NAMES } from '../server/weather';
import { housesAwake, placeOf } from '../server/village-life';
import { FarmView, type FarmAction } from './farm';
import { FARM_MAP, baseMap } from '../server/farm-rules';
import { canTake, hasGate } from '../server/passages';
import { FIGURE_SCALE, FOOT, HIT_FX, figureOriginY, depthAt, monsterDepth, flightAngle, flightMs, hitFx, walkFrame } from './fx';
import { lookOfSpeaker, npcArt } from './looks';
import { linesFor, sceneOf, type Line } from './story-lines';
import { warmPortraits } from './portraits';
import { addAccents, isWet } from './accents';
import { Ambient } from './motion';
import { SkillFx, type Cast } from './skill-fx';
import { ELEMENTS, EffectBudget, LEVELS, elementOf, planFor, tierOf, type Level } from './skill-tiers';
import village from './village.json';
import { COOLDOWN_MS, PVP_MAPS, SKILL_STATS, seasonAt, tribulationReady } from '../server/rules';
import { AutoFarm, STOP_TEXT, clockText, loadSettings, stopReason, type StopReason } from './auto-farm';
import { realmOfLevel } from '../server/stats';
import { sketch, type Thing } from './map-sketch';

const GROUNDS = new Set(['sect', 'battlefield', 'sea', 'chutuoc', 'tuyetvuc', 'thienvan', 'lathien', 'dongphugioi', 'tiencuong', 'dapthien']); // painted by design/dung-nen.py
const MAP_NAMES: Record<string,string> = { village:'Sơn Thôn', sect:'Cửu Tiêu Tông', battlefield:'Vực Ngoại Chiến Trường', sea:'Huyết Hải', chutuoc:'Hỏa Phượng Quốc', tuyetvuc:'Tuyết Vực · Luyện Hồn Tông', thienvan:'Thiên Cơ Tinh', lathien:'Tinh Hà Vực Tinh Vực', dongphugioi:'Động Phủ Giới', tiencuong:'Thượng Giới Đại Lục', dapthien:'Cầu Đạp Thiên', nongtrai:'Nông Trại' };
// 12 Đạo Ảnh: anim-<anim>-{down,left,right,up}-{0..3} khung đi, cast-<cast>-{attack,cast,meditate,life}-{0..3}
const DAO_ANH_FORMS = [
  { name:'Lâm Nghịch', anim:'lamnghich', cast:'lamnghich' }, { name:'Uyển Nhi', anim:'uyennhi', cast:'uyennhi' },
  { name:'Nam Cung Liệt', anim:'namcung', cast:'namcung' }, { name:'Điệp Vũ', anim:'diepv', cast:'diepv' },
  { name:'Thanh Lôi', anim:'thanhthuy2', cast:'thanhthuy' }, { name:'Cự Nham', anim:'thacsen', cast:'thacsen' },
  { name:'Thiên Cơ Tử', anim:'thienco', cast:'thienco' }, { name:'Ảnh Vô Tung', anim:'donthien2', cast:'donthien' },
  { name:'Kim Giáp Hầu', anim:'langhau', cast:'langhau' }, { name:'Tuyết Vũ Dao', anim:'tuyetvu', cast:'tuyetvu' },
  { name:'Bạch Kiếm Sinh', anim:'chudat2', cast:'chudat' }, { name:'Tử Mị Nhi', anim:'liumy', cast:'liumy' },
];
// mục tiêu chính tuyến khớp CHAPTERS phía server (progression.ts), chỉ để hiển thị tracker
const CHAPTER_OBJECTIVES = [
  '', // depends on the device, see objective()
  'Bái nhập Cửu Tiêu Tông (Nhiều hơn > Tông & bang)',
  'Hạ 5 quái trên đường tu luyện',
  'Đạt Ngưng Khí tầng 3 hoặc đột phá Trúc Cơ',
  'Hái 6 linh thảo (Nhiều hơn > Hằng ngày)',
  'Đạt 100 chiến công (PvP / boss)',
];
// texture chỉ có bản procedural trong sprites.ts, không có file assets/<key>.png -> không lazy-load
const PROCEDURAL_ONLY = new Set(['aura', 'artifact-orb', 'fx-fireball', 'tree-autumn']);
// shortcut: FIT leaves bars on windows narrower than 16:10 or wider than 2:1 (the map is 1600 px wide), enlarge the maps to go wider
const MAX_VIEW_W = 1600;
const viewWidth = () => Math.round(Phaser.Math.Clamp(800 * window.innerWidth / window.innerHeight, 1280, MAX_VIEW_W));
const FLAT = new Set(['tree4-7', 'tree3-11']); // lotus leaves lie on the water and cast nothing
const MOUNT_ART: Record<string, string> = { 'Tiên Hạc': 'mount-crane', 'Cửu Vĩ Hồ Cưỡi': 'mount-fox', 'Hỏa Phượng Linh Cưỡi': 'mount-phoenix', 'Thái Cổ Lôi Long Cưỡi': 'mount-dragon' };
const WING_TINT: Record<string, number> = { 'Hỏa Diễm Chi Dực': 0xffa060, 'Thất Thải Tiên Dực': 0xffb0f0 }; // the flying sword of the others keeps its own blue
const CHORES: [RegExp, Chore][] = [[/\/gather\/fish/, 'fish'], [/\/(cave|farm)\/plant|\/farm\/(water|fertilize)/, 'plant'], [/\/gather\/herb|\/(cave|farm)\/harvest|\/animal\/collect/, 'pick'], [/\/alchemy\/craft/, 'brew']];
const CHORE_MS: Record<Chore, number> = { fish: 2600, plant: 1100, pick: 950, brew: 1700 };
const FLOATS = new Set(['mob-butterfly', 'mob4-ghost-8']); // these have no feet on the ground
const SERVER_STEP_MS = 1100; // monsters step this often on the server (WorldRoom), the client spreads the step over it
const TYPE = { fontFamily: '"Alegreya Sans"', fontStyle: '500' };
const TAG_DEPTH = 8.4; // just under the names of people and gates (8.5), above roofs and the light layer (8)
const TAG_TOP = -63, TAG_BOTTOM = -14; // a monster's name, bar and numbers, measured from its centre
const EFFECTS_KEY = 'cuutieu-hieu-ung';
const savedEffects = (): Level => LEVELS.find(l => l.id === localStorage.getItem(EFFECTS_KEY))?.id ?? 'auto';
class WorldScene extends Phaser.Scene {
  room?: Room;
  sprites = new Map<string, Phaser.GameObjects.Container>();
  worldObjects: Phaser.GameObjects.GameObject[] = [];
  heldKeys = new HeldKeys(); walk = new WalkTarget(); walkMark?: Phaser.GameObjects.Ellipse;
  hud!: ReturnType<typeof mountHud>;
  musicOn = false; autoFarm?: AutoFarm; nextAutoDraw = 0; pills?: number; lighting = new WorldLighting(this); audioCtx?: AudioContext; musicTimer?: number;
  // lazy-load: resolved key -> texture key giữ art vẽ tay (key hoặc key+'~hd' khi key đã có bản procedural)
  resolvedTex = new Map<string, string>(); failedTex = new Set<string>();
  lazyCbs = new Map<string, ((texKey: string) => void)[]>(); inflightTex = new Map<string, string>();
  atlases = new Atlases(this); loadingPages = new Set<string>(); brokenAtlases = new Set<string>(); // atlases that failed to load: their sprites come one by one
  outfitStep = 0; outfit: { kind: 'default' | 'daoanh' | 'donghua'; daoIdx: number; donghuaKey: string } = { kind: 'default', daoIdx: 0, donghuaKey: '' };
  castUntil = 0; lastCastAt = 0; castId = 0; myName = '';
  tagMemory: Memory = new Map(); nextTagLayout = 0;
  monsterViews = new Map<string, any>(); sessionKills = 0;
  countedKillIds = new Set<string>(); // quái đã tính kill cho mình, xóa khi quái sống lại (chống đếm trùng vfx/state)
  lastHitByMonster = new Map<string, { fromMe: boolean; at: number; landAt: number }>(); // đòn gần nhất lên từng quái (theo vfx), landAt: lúc đạn chạm
  meditating = false; lastMeditateFrame = -1; lastMoveAt = 0; pendingSyncState = false;
  storyInfo?: { chapter: number; total: number; current: string; daoAnh?: string[]; activeDaoAnh?: string };
  panel!: ReturnType<typeof mountPanel>;
  animator = new Animator(this); idlers: { img: Phaser.GameObjects.Image; art: string; from: number }[] = []; nextBreath = 0;
  life = new VillageView(this); sky = new WeatherView(this); clock = new WorldTime(); bodies = new Map<string, Body>(); // bodies: people of the room by id
  farm = new FarmView(this); farmBusy = false;
  pos = { x: 0, y: 0 }; posMap = ''; nextSendAt = 0; // vị trí dự đoán phía client của chính mình, server vẫn quyết định
  dialogueNpcId = ''; pillBusy = false; nextPromptCheck = 0;
  preload() {
    // Only the shared atlas (players, gates). Everything else loads on demand through ensureTexture()/lazyImg(), mostly as the atlas of the current map.
    this.load.on('filecomplete', (key: string) => this.resolvedTex.set(key, key));
    this.load.on('loaderror', (file: any) => {
      const sheet = /^atlas\/(.+)-\d+$/.exec(file.key); // its sprites fall back to their own files
      if (sheet) { this.brokenAtlases.add(sheet[1]); this.loadingPages.delete(file.key); return; }
      const key = this.inflightTex.get(file.key);
      if (key) { // lazy-load thất bại: giữ placeholder/procedural, không hiện __MISSING
        this.inflightTex.delete(file.key); this.failedTex.add(key);
        (this.lazyCbs.get(key) || []).forEach(cb => cb(key)); this.lazyCbs.delete(key);
      } else this.failedTex.add(file.key);
    });
    const loading = this.add.text(this.scale.width / 2, 400, 'Đang vào tiên cảnh… 0%', { ...TYPE, fontSize: '24px', color: '#ffe9a8' }).setOrigin(0.5);
    const showProgress = (v: number) => loading.setText(`Đang vào tiên cảnh… ${Math.round(v * 100)}%`);
    this.load.on('progress', showProgress);
    this.load.once('complete', () => { this.load.off('progress', showProgress); loading.destroy(); }); // lazy loads reuse this loader
    for (const [key, url] of this.atlases.pages(COMMON)) this.load.image(key, url);
  }
  // ---- lazy-load theo nhu cầu: load.image khi cần, xong thì refresh (setTexture) tại chỗ ----
  ensureTexture(key: string, cb?: (texKey: string) => void) {
    const done = this.resolvedTex.get(key);
    if (done) { cb?.(done); return; }
    if (this.failedTex.has(key) || PROCEDURAL_ONLY.has(key)) { cb?.(key); return; }
    const cbs = this.lazyCbs.get(key);
    if (cbs) { if (cb) cbs.push(cb); return; }
    this.lazyCbs.set(key, cb ? [cb] : []);
    if (readDressed(key)) { this.sew(key); return; }
    this.flushLazy();
  }
  /** Dressed frames are painted here instead of loaded. A failure shows the plain clothes. */
  sew(key: string) {
    const done = () => { (this.lazyCbs.get(key) || []).forEach(cb => cb(key)); this.lazyCbs.delete(key); };
    composeFrame(key).then(canvas => {
      if (!this.textures.exists(key)) { // on a sheet whose sides are powers of two: only those get mipmaps, and without them the figure looks jagged
        const sheet = document.createElement('canvas'), side = (n: number) => 2 ** Math.ceil(Math.log2(n)); sheet.width = side(canvas.width); sheet.height = side(canvas.height);
        sheet.getContext('2d')!.drawImage(canvas, 0, 0);
        const tex = this.textures.addCanvas(key, sheet)!; tex.get().setSize(canvas.width, canvas.height);
        tex.getSourceImage = () => canvas; // the animator bends the figure alone
      }
      this.resolvedTex.set(key, key); done();
    }).catch(() => { this.failedTex.add(key); done(); });
  }
  /** Drops the frames of a look nobody here wears any more: about 0.5 MB each, up to 16 for a look. */
  unsew(code: string) {
    if (!code || !this.room || [...(this.room.state as any).players.values()].some((p: any) => figureCode(p.look, p.gender, p.weapon) === code)) return;
    for (const key of [...this.resolvedTex.keys()]) if (readDressed(key)?.code === code) { this.resolvedTex.delete(key); this.textures.remove(key); }
    this.animator.forget(code);
  }
  flushLazy() {
    if (this.load.isLoading()) return; // sự kiện 'complete' của loader sẽ flush tiếp phần đang xếp hàng
    let added = false;
    for (const key of [...this.lazyCbs.keys()]) {
      if (readDressed(key)) continue;
      if (this.resolvedTex.has(key) || this.failedTex.has(key)) continue;
      const group = this.atlases.groupOf(key);
      if (group && !this.brokenAtlases.has(group)) {
        if (this.atlases.arrived(group)) { this.openAtlas(group); if (this.resolvedTex.has(key)) continue; }
        else {
          for (const [page, url] of this.atlases.pages(group)) if (!this.textures.exists(page) && !this.loadingPages.has(page)) {
            this.loadingPages.add(page); this.load.image(page, url); added = true;
            this.load.once(`filecomplete-image-${page}`, () => {
              this.loadingPages.delete(page);
              if (!this.atlases.wanted(group)) this.textures.remove(page); // we have left that map already
              else if (this.atlases.arrived(group)) this.openAtlas(group);
            });
          }
          continue;
        }
      }
      if ([...this.inflightTex.values()].includes(key)) continue;
      // key đã có texture procedural (sprites.ts) thì nạp art vẽ tay dưới key+'~hd' để không bị
      // TextureManager từ chối trùng key; ảnh đang hiện bản procedural sẽ được refresh sang bản vẽ tay.
      const texKey = this.textures.exists(key) ? key + '~hd' : key;
      if (this.textures.exists(texKey)) {
        this.resolvedTex.set(key, texKey);
        (this.lazyCbs.get(key) || []).forEach(cb => cb(texKey)); this.lazyCbs.delete(key);
        continue;
      }
      this.inflightTex.set(texKey, key);
      this.load.image(texKey, artUrl(key));
      this.load.once(`filecomplete-image-${texKey}`, () => {
        this.inflightTex.delete(texKey); this.resolvedTex.set(key, texKey);
        (this.lazyCbs.get(key) || []).forEach(cb => cb(texKey)); this.lazyCbs.delete(key);
      });
      added = true;
    }
    if (added) this.load.start();
  }
  /** An atlas has arrived: every sprite in it is ready, and whoever waited for one gets it now. */
  openAtlas(group: string) {
    for (const [key, texKey] of this.atlases.install(group)) {
      this.resolvedTex.set(key, texKey);
      (this.lazyCbs.get(key) || []).forEach(cb => cb(texKey)); this.lazyCbs.delete(key);
    }
  }
  /** Frees the art of the map we just left. Runs after its objects are gone and before the new ones ask for theirs. */
  switchAtlas(map: string) {
    const next = atlasOfMap(map); if (next === this.atlases.map) return;
    for (const key of [...this.lazyCbs.keys()]) if (this.atlases.groupOf(key) === this.atlases.map) this.lazyCbs.delete(key); // only objects of the old map waited for these
    this.atlases.map = next;
    for (const v of this.monsterViews.values()) { v.img.setTexture('__clear'); v.mobKey = ''; } // syncMonster() dresses those who live here
    const lost = new Set(this.atlases.release());
    this.animator.drop(lost);
    for (const [key, texKey] of this.resolvedTex) if (lost.has(texKey)) this.resolvedTex.delete(key);
  }
  // add.image có lazy-load: hiện placeholder (procedural nếu có, không thì trong suốt), tải xong tự refresh
  /** An image that shows `key` as soon as it is loaded. The name stays with it as data, for the drawn map. */
  lazyImg(x: number, y: number, key: string): Phaser.GameObjects.Image { return this.lazyArt(x, y, key).setData('art', key); }
  private lazyArt(x: number, y: number, key: string): Phaser.GameObjects.Image {
    if (!this.textures.exists('__clear')) this.textures.createCanvas('__clear', 2, 2);
    const ready = this.resolvedTex.get(key);
    if (ready || PROCEDURAL_ONLY.has(key)) return this.add.image(x, y, ready || key);
    const img = this.add.image(x, y, this.textures.exists(key) ? key : '__clear');
    let dw = 0, dh = 0; // ghi nhớ displaySize để khôi phục sau khi đổi texture (scale thì Phaser tự giữ)
    const origSDS = img.setDisplaySize.bind(img), origSS = img.setScale.bind(img);
    (img as any).setDisplaySize = (w: number, h: number) => { dw = w; dh = h; return origSDS(w, h); };
    (img as any).setScale = (sx: number, sy?: number) => { dw = 0; dh = 0; return origSS(sx, sy); };
    this.ensureTexture(key, texKey => {
      if (!img.active || this.failedTex.has(key)) return;
      img.setTexture(texKey);
      if (dw) origSDS(dw, dh);
    });
    return img;
  }
  // đổi texture cho ảnh đang sống (thân nhân vật/mặt nộ): chưa tải xong thì giữ khung cũ, xong mới refresh
  applyTexture(img: Phaser.GameObjects.Image, key: string, scale?: number) {
    img.setData('wantKey', key);
    const ready = this.resolvedTex.get(key);
    if (ready) {
      // Same frame as last time, with nothing moved by anyone else: a walking figure must not be re-placed on every update.
      const at = img.getData('placed') as { ready: string; oy: number; scale?: number } | undefined;
      if (at && at.ready === ready && at.scale === scale && img.texture.key === ready && img.originY === at.oy && (!scale || img.scaleX === scale)) return;
      img.setTexture(ready).setOrigin(0.5, figureOriginY(key, img.height)); if (scale) img.setScale(scale);
      img.setData('placed', { ready, oy: img.originY, scale });
      return;
    }
    if (this.failedTex.has(key) || PROCEDURAL_ONLY.has(key)) {
      if (this.textures.exists(key)) { img.setTexture(key).setOrigin(0.5, figureOriginY(key, img.height)); if (scale) img.setScale(scale); }
      return;
    }
    this.ensureTexture(key, texKey => {
      if (img.active && img.getData('wantKey') === key && !this.failedTex.has(key)) {
        img.setTexture(texKey).setOrigin(0.5, figureOriginY(key, img.height)); if (scale) img.setScale(scale);
      }
    });
  }
  create() {
    // A query of its own: the browser skips `change` on a list whose `matches` was already read, and update() reads reducedMotion all the time.
    this.ambient.follow(window.matchMedia(this.reducedMotion.media));
    if (this.atlases.arrived(COMMON)) this.openAtlas(COMMON);
    makeTextures(this); // procedural fallback; hand-drawn assets loaded in preload keep their keys
    if (!this.textures.exists('__clear')) this.textures.createCanvas('__clear', 2, 2);
    this.load.on('complete', () => this.flushLazy()); // nạp tiếp các asset lazy xếp hàng trong lúc loader bận
    this.ensureTexture('fx-slash'); // the effects atlas, before the first fight
    this.cameras.main.setBackgroundColor('#183826'); this.cameras.main.setBounds(0,0,1600,1100); this.cameras.main.setZoom(1);
    this.heldKeys.listen(window, document);
    // On the canvas itself, so a click that lands on the HUD, a panel or the chat never gets here.
    this.game.canvas.addEventListener('pointerdown', e => { if (isWalkClick(e)) this.walkTo(e); });
    this.hud = mountHud(action => this.act(action));
    this.panel = mountPanel(() => (this.room?.state as any)?.players.get(this.room!.sessionId)?.spiritStones ?? 0, (action, ask) => this.act(action, ask), (type, payload, ask) => this.ask(type, payload, ask));
    for (const [key, action] of Object.entries(KEY_ACTIONS)) // holding a key repeats attacks only, never a toggle or a pill
      this.input.keyboard!.on('keydown-' + key, (e: KeyboardEvent) => { if (!e.repeat || action in COOLDOWN_MS) this.act(action); });
    this.updateQuestTracker();
    // API call thành công từ bảng Nhiều hơn hoặc HUD -> syncState để room nạp lại Linh Thạch/tu vi từ DB;
    // câu cá, trồng, hái, luyện đan thì diễn hành động đời sống
    window.addEventListener('cuutieu-api-success', (e: any) => {
      if (this.room) this.room.send('syncState'); else this.pendingSyncState = true;
      const path = String(e.detail?.path || '');
      const chore = CHORES.find(([re]) => re.test(path))?.[1]; if (chore) this.doChore(chore);
      this.farm.apply(e.detail.data);
      if (path.includes('/farm/') && e.detail.data?.message) this.showToast(e.detail.data.message);
      if (path.includes('/daoanh/activate')) this.wearDaoAnh(DAO_ANH_FORMS.findIndex(f => f.name === e.detail.body?.name));
      void this.fetchStory(); void this.countPills(); // chính tuyến và túi đồ có thể vừa đổi
    });
    this.lighting.create();
    this.startTimers();
    window.addEventListener('cuutieu-chat', (e: any) => this.room?.send('chat', e.detail));
    window.addEventListener('cuutieu-logout', () => void this.leaveWorld());
    window.addEventListener('resize', () => { if (viewWidth() !== this.scale.width) this.scale.setGameSize(viewWidth(), 800); });
    void this.connect();
  }
  /** Sends the hero to the clicked ground: the feet arrive there, so the centre goes FOOT higher. */
  walkTo(e: PointerEvent) {
    const me: any = (this.room?.state as any)?.players.get(this.room!.sessionId);
    if (!me || me.hp <= 0 || !this.room!.connection.isOpen) return;
    const at = pageToMap({ x: e.clientX, y: e.clientY }, this.game.canvas.getBoundingClientRect(), this.cameras.main.worldView);
    this.stopWalk();
    const goal = this.walk.set({ x: at.x, y: at.y - FOOT });
    this.walkMark = this.add.ellipse(goal.x, goal.y + FOOT, 34, 17, 0xffe9a8, 0.22).setStrokeStyle(2.5, 0xffe9a8, 0.95).setDepth(1); // on the ground, under everyone
    this.ambient.add({ targets: this.walkMark, scale: 0.65, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }
  stopWalk() {
    this.walk.cancel();
    if (this.walkMark) { this.tweens.killTweensOf(this.walkMark); this.walkMark.destroy(); this.walkMark = undefined; }
  }
  startTimers() {
    this.tickClock();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tickClock() });
    this.time.addEvent({ delay: 400, loop: true, callback: () => this.drawMinimap() });
    this.time.addEvent({ delay: 20000, loop: true, callback: () => { if (this.room) void this.fetchStory(); } }); // tracker theo kịp khi nhận thưởng chính tuyến
  }
  /** Logs out: the server saves on leave, then the scene goes back to how create() left it and waits for the next login. */
  async leaveWorld() {
    const { room } = this; if (!room) return;
    this.room = undefined; // update() and every handler stop here
    this.stopWalk();
    room.removeAllListeners(); // leaving on purpose is not a lost connection
    await Promise.race([room.leave(true).catch(() => {}), new Promise(done => setTimeout(done, 3000))]); // offline: the server saves on its own
    if (this.musicOn) this.toggleMusic();
    clearTimeout(this.asked?.timer); this.asked = undefined;
    this.farm.forget(); this.panel.reset(); this.hud.reset();
    this.skillFx.endWarning(); this.sky.forget(); // stop boss zones and weather effects (and their update listeners) before the objects are destroyed
    this.tweens.killAll(); this.ambient.clear(); this.time.removeAllEvents();
    this.cameras.main.stopFollow(); this.cameras.main.resetFX();
    for (const o of this.children.getAll()) o.destroy();
    this.worldObjects = []; this.idlers = []; this.dragonImg = undefined;
    for (const store of [this.sprites, this.monsterViews, this.countedKillIds, this.lastHitByMonster]) store.clear();
    this.storyInfo = undefined; this.sessionKills = 0; this.dialogueNpcId = ''; this.myName = ''; this.posMap = '';
    this.autoFarm = this.pills = undefined; this.meditating = this.pendingSyncState = this.pillBusy = this.farmBusy = false;
    this.outfitStep = 0; this.outfit = { kind: 'default', daoIdx: 0, donghuaKey: '' };
    this.castUntil = this.lastCastAt = this.rageUntil = 0; this.castId++;
    this.life.leave(); this.bodies.clear();
    this.lighting.create();
    this.startTimers();
    window.dispatchEvent(new Event('cuutieu-left')); // the login form reads __auth, then clears it
    void this.connect();
  }
  /** The panel request whose answer (room message 'result') is still due. */
  asked?: Ask & { action: string; timer: number };
  /** Sends a room message for the panel and routes the server's answer back to it. */
  ask(type: string, payload: unknown, ask?: Ask, action = type) {
    if (ask) {
      clearTimeout(this.asked?.timer);
      const timer = window.setTimeout(() => { this.asked = undefined; ask.report(ask.label, 'máy chủ chưa trả lời, hãy thử lại', false); }, 5000);
      this.asked = { ...ask, action, timer };
      if (!this.room) { this.onResult({ action, ok: false, text: 'chưa kết nối máy chủ' }); return; }
    }
    this.room?.send(type, payload);
  }
  onResult(m: { action: string; ok: boolean; text: string }) {
    const { asked } = this;
    if (asked?.action !== m.action) { (window as any).__sysLog?.(m.text); return; }
    clearTimeout(asked.timer); this.asked = undefined;
    asked.report(asked.label, m.text, m.ok);
  }
  /** One entry for keys, HUD buttons and the key list. `ask` is set when the panel wants to show the outcome. */
  act(action: string, ask?: Ask) {
    const say = (text: string, ok = true) => ask?.report(ask.label, text, ok);
    if (!this.room) { say('chưa kết nối máy chủ', false); return; }
    const me: any = (this.room.state as any).players.get(this.room.sessionId);
    if (me?.hp <= 0 && (action in COOLDOWN_MS || ['pill', 'interact', 'meditate'].includes(action))) { say('đang trọng thương, chờ hồi sinh', false); return; }
    switch (action) {
      case 'artifact': this.ask('artifact', undefined, ask); this.castAttack('cast'); break;
      case 'pill': void this.usePill(ask?.report); break;
      case 'interact': this.interactOrTravel(ask); break;
      case 'outfit': say(this.cycleOutfit()); break; // default, then owned Đạo Ảnh, then 32 still looks
      case 'meditate': { const was = this.meditating, text = this.toggleMeditate(); say(text, was !== this.meditating); break; }
      case 'farm': {
        if (this.autoFarm) { this.stopAuto(); say('đã tắt'); break; }
        const no = this.autoStop(me); if (no) { const text = `chưa bật được, ${STOP_TEXT[no]}`; if (ask) say(text, false); else (window as any).__sysLog?.('Treo máy: ' + text); break; }
        this.autoFarm = new AutoFarm(me, performance.now(), SKILL_STATS, COOLDOWN_MS); this.nextAutoDraw = 0;
        void this.countPills();
        if (ask) say('đã bật'); else (window as any).__sysLog?.(byDevice('Bật treo máy đánh quái (T)', 'Bật treo máy đánh quái'));
        break;
      }
      case 'autoset': this.panel.toggle('Treo máy'); break;
      case 'pvp': this.ask('pvp', undefined, ask); break;
      case 'boss': this.ask('worldBoss', undefined, ask); break;
      case 'char': this.hud.toggleSheet(me); say('đã mở hoặc đóng bảng Nhân vật'); break;
      case 'quest': this.panel.toggle('Nhiệm vụ'); say('đã mở'); break;
      case 'keys': this.panel.toggle('Phím tắt'); break;
      case 'bag': this.panel.toggle('Túi đồ'); say('đã mở'); break;
      case 'market': this.panel.toggle('Chợ'); break;
      case 'mail': this.panel.toggle('Thư & bạn'); break;
      case 'guild': this.panel.toggle('Tông & bang'); break;
      case 'forms': this.panel.toggle('Đạo Ảnh'); break;
      case 'map': this.hud.toggleMap(); this.drawMinimap(); say('đã mở hoặc đóng bản đồ'); break;
      case 'cultivate': this.panel.toggle('Tu luyện'); say('đã mở'); break;
      case 'music': this.toggleMusic(); say(this.musicOn ? 'đã bật nhạc' : 'đã tắt nhạc'); break;
      case 'effects': {
        const next = LEVELS[(LEVELS.findIndex(l => l.id === this.effects.level) + 1) % LEVELS.length];
        this.effects.level = next.id; localStorage.setItem(EFFECTS_KEY, next.id);
        if (ask) say('mức ' + next.name); else (window as any).__sysLog?.('Hiệu ứng: mức ' + next.name);
        break;
      }
      case 'endtalk': this.closeDialogue(); break;
      case 'nexttalk': this.nextLine(); break;
      case 'closesheet': this.hud.closeSheet(); break;
      case 'escape': this.closeDialogue(); this.hud.closeSheet(); this.hud.toggleMap(false); document.getElementById('system')!.hidden = true; break;
      default: this.sendSkill(action, ask);
    }
  }
  autoStop(me: any): StopReason | undefined { return stopReason(me.hp, tribulationReady(me.realm, me.layer, me.cultivation), loadSettings()); }
  stopAuto(why?: StopReason) {
    const run = this.autoFarm; if (!run) return;
    this.autoFarm = undefined; this.hud.auto(); this.lastMoveAt = this.time.now; // do not sit down to meditate at once
    const n = (x: number) => x.toLocaleString('vi');
    (window as any).__sysLog?.(`Tắt treo máy${why ? ` vì ${STOP_TEXT[why]}` : ''}. Sau ${clockText(performance.now() - run.startedAt)}: hạ ${n(run.kills)} quái, +${n(run.cultivation)} tu vi, +${n(run.stones)} Linh Thạch`);
    if (why) this.showToast(`Tắt treo máy: ${STOP_TEXT[why]}`);
  }
  /** One frame of auto-farm: sends at most one action and returns where to walk. */
  runAuto(self: any, steering: boolean): { dx: number; dy: number } {
    const run = this.autoFarm!, now = performance.now(), state = this.room!.state as any, foes: any[] = [];
    state.players.forEach((p: any, id: string) => { if (id !== this.room!.sessionId && p.map === self.map && p.hp > 0 && (PVP_MAPS.includes(p.map) || (self.pvp && p.pvp))) foes.push(p); });
    const step = run.step({ me: self, mobs: [...state.monsters], foes, pills: this.pills, now, steering }, loadSettings());
    if (step.noPill) (window as any).__sysLog?.('Treo máy: đã hết Hồi Xuân Đan, luyện thêm ở mục Túi đồ');
    if (step.action === 'pill') void this.usePill(); else if (step.action) this.sendSkill(step.action);
    if (now >= this.nextAutoDraw) {
      this.nextAutoDraw = now + 500;
      this.hud.auto({ time: clockText(now - run.startedAt), note: step.note, kills: run.kills, cultivation: run.cultivation, stones: run.stones, perHour: run.perHour(now) });
    }
    return step;
  }
  async usePill(report?: Report) {
    if (this.pillBusy) return;
    this.pillBusy = true;
    await runAction('Hồi Xuân Đan', '/life/alchemy/use', { pill: 'Hồi Xuân Đan' }, report);
    this.pillBusy = false;
  }
  async countPills() {
    try { this.pills = Number((await loadMe()).state.inventory?.['Hồi Xuân Đan'] ?? 0); this.hud.pills(this.pills); } catch { /* the next successful action asks again */ }
  }
  renderWorld(map: string) {
    this.worldObjects.forEach(o => { this.tweens.killTweensOf(o); o.destroy(); }); this.worldObjects = []; this.idlers = []; this.animator.clear(); this.skillFx.endWarning(); this.ambient.clear();
    this.switchAtlas(map);
    this.hud.place(MAP_NAMES[baseMap(map)] || (map.startsWith('bicanh:') ? 'Bí Cảnh' : map));
    this.farm.leave(); this.life.leave(); this.bodies.clear();
    this.sky.enter(map, this.clock.now()); this.lighting.tint = WEATHER_TINT[this.sky.now]; this.lighting.awake = map === 'village' ? housesAwake(this.clock.now()) : undefined;
    if (map === 'village') this.renderVillage(); else if (baseMap(map) === FARM_MAP) void this.farm.enter(); else this.renderScatter(map);
    this.renderInhabitants(baseMap(map));
    if (map === 'village') this.life.enter(this.bodies, village.pond as Pond);
    this.lighting.enter(this.clock.now(), map === 'village' ? village.pond as Pond : undefined);
    this.tickClock(); // the new map shows its own weather at once
  }
  // Hand-placed scene: layout in village.json, art built by design/dung-son-thon.py from the same file.
  // All houses are drawn facing down-left; a fifth value `true` mirrors one, so both sides of the road face each other.
  renderVillage() {
    this.worldObjects.push(this.lazyImg(0, 0, 'village/ground').setOrigin(0).setDepth(-3), ...addAccents(this, 'village'));
    for (const [key, x, footY, scale, flip = false] of village.scenery as [string, number, number, number, boolean?][])
      this.worldObjects.push(this.lazyImg(x, footY, `village/${key}`).setOrigin(0.5, 1).setScale(scale).setFlipX(flip).setDepth(depthAt(footY - FOOT)).setData('cover', true).setData('flat', FLAT.has(key)));
    const season = seasonAt(this.clock.now()), snow = season === 'Đông';
    for (let i = 0; i < (snow ? 40 : 16); i++) { // blossoms from the two cherry trees, or whatever the season lets fall
      const [x, y] = snow ? [(i * 397) % 1600, (i * 211) % 960] : i % 2 ? [1380 + (i * 37) % 110, 130 + (i * 23) % 60] : [270 + (i * 37) % 100, 215 + (i * 23) % 60];
      const petal = this.add.ellipse(x, y, snow ? 4 : 6, 4, SEASON_DRIFT[season], 0.9).setDepth(6.5);
      this.worldObjects.push(petal);
      this.ambient.add({ targets: petal, x: petal.x - 90, y: petal.y + 130, angle: 260, alpha: 0, duration: 5200 + i * 410, repeat: -1, delay: i * 640 });
    }
  }
  // Fade what stands in front of our own character; nothing on these maps collides yet.
  fadeCovers(me: Phaser.GameObjects.Container) {
    for (const o of this.worldObjects as any[]) {
      if (!o.getData?.('cover')) continue;
      const hides = o.y > me.y + FOOT && o.y - o.displayHeight * 0.9 < me.y && Math.abs(o.x - me.x) < o.displayWidth * 0.5;
      o.alpha += ((hides ? 0.45 : 1) - o.alpha) * 0.15;
    }
  }
  followShadows(me: Phaser.GameObjects.Container) {
    const actors = new Map<object, Actor>();
    this.sprites.forEach(c => actors.set(c, { body: (c as any).mountArt ? (c as any).mount : (c as any).figure, x: c.x, feet: c.y + FOOT, visible: c.visible }));
    for (const v of this.monsterViews.values()) actors.set(v, { body: v.img, x: v.c.x, feet: v.c.y + v.img.displayHeight * (1 - v.img.originY), visible: v.c.visible });
    this.life.addActors(actors);
    this.lighting.follow(actors, me);
  }
  renderScatter(map: string) {
    const theme = themeOf(map);
    const st: any = this.room!.state;
    const isCosmic = ['thienvan', 'lathien', 'dapthien', 'dongphugioi'].includes(theme) || map.startsWith('bicanh:');
    // One painted ground per map (design/dung-nen.py), so shores, roads and snow meet without square steps.
    if (theme !== 'cave') this.worldObjects.push(this.lazyImg(0, 0, `nen/${GROUNDS.has(theme) ? theme : 'lathien'}`).setOrigin(0).setDepth(-3), ...addAccents(this, theme));
    else for (let x = 0; x < 1600; x += 64) for (let y = 0; y < 1100; y += 64)
      this.worldObjects.push(this.lazyImg(x + 32, y + 32, 'tile-wood').setDepth(-3).setDisplaySize(64, 64));

    // Giữ thoáng quanh spawn, cổng, NPC và quái để không vật trang trí nào che mục tiêu.
    const clearPoints: { x: number; y: number }[] = [{ x: 800, y: 620 }, { x: 800, y: 240 }];
    st.portals.forEach((p: any) => { if (p.map === map) clearPoints.push({ x: p.x, y: p.y }); });
    st.npcs.forEach((n: any) => { if (n.map === map) clearPoints.push({ x: n.x, y: n.y }); });
    st.monsters.forEach((m: any) => { if (m.map === map) clearPoints.push({ x: m.x, y: m.y }); });
    const onPath = (x: number, y: number) => (theme === 'sect' || theme === 'cave') && (Math.abs(x - 800) < 105 || Math.abs(y - 606) < 88);
    const isClear = (x: number, y: number, pad = 115) => !onPath(x, y) && !isWet(theme, x, y) && clearPoints.every(p => Math.hypot(p.x - x, p.y - y) >= pad);
    const placeCover = (x: number, y: number, key: string, scale: number) => {
      const o = this.lazyImg(x, y, key === 'rock' ? 'village/rock' : key).setOrigin(0.5, 1).setScale(scale).setDepth(depthAt(y - FOOT)).setData('cover', true);
      this.worldObjects.push(o);
      return o;
    };

    let seed = map.length * 7919 + 13;
    const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

    if (theme === 'sect') {
      // Cửu Tiêu Tông: bố cục sân đá đối xứng theo mẫu gọn gàng của Sơn Thôn.
      placeCover(800, 210, 'gate', 0.9);
      placeCover(420, 310, 'pavilion', 0.72);
      placeCover(1180, 310, 'pavilion', 0.72);
      for (const [x, y] of [[680, 290], [920, 290], [680, 680], [920, 680], [680, 900], [920, 900]] as const) {
        if (isClear(x, y, 70)) placeCover(x, y, 'lantern', 0.34);
      }
      if (isClear(620, 490, 90)) placeCover(620, 490, 'stele', 0.42);
      if (isClear(980, 490, 90)) placeCover(980, 490, 'furnace', 0.42);
      for (let x = 60; x <= 1540; x += 96) {
        if (Math.abs(x - 800) > 150) {
          placeCover(x, 120 + (x % 24), x % 192 === 0 ? 'tree-peach' : 'tree-pine', 0.56);
          placeCover(x, 1055, x % 192 === 0 ? 'bamboo' : 'tree-pine', 0.56);
        }
      }
      for (let y = 200; y <= 980; y += 110) {
        if (isClear(65, y, 100)) placeCover(65, y, y % 220 === 0 ? 'bamboo' : 'tree-pine', 0.55);
        if (isClear(1535, y, 100)) placeCover(1535, y, y % 220 === 0 ? 'tree-peach' : 'tree-pine', 0.55);
      }
      for (let i = 0; i < 16; i++) {
        const px = 140 + rnd() * 1320, py = 140 + rnd() * 820;
        if (isClear(px, py, 95)) this.worldObjects.push(this.lazyImg(px, py, i % 2 ? 'flowers' : 'herbs').setDepth(-1.6).setScale(0.24));
      }
    } else if (theme === 'sea') {
      // Huyết Hải: bãi cát + mặt biển viền + đá/thuyền, không có tre hay hoa đào.
      for (let i = 0; i < 18; i++) {
        const x = 100 + rnd() * 1400, y = 160 + rnd() * 800;
        if (isClear(x, y, 120)) placeCover(x, y, i % 4 === 0 ? 'stele' : 'rock', 0.45 + rnd() * 0.2);
      }
      for (const [x, y] of [[360, 150], [1290, 1010]] as const) placeCover(x, y, 'boat', 0.5); // afloat in the two bays
      if (isClear(310, 340, 120)) placeCover(310, 340, 'pavilion', 0.68);
      for (const [x, y] of [[340, 620], [1220, 420]] as const) {
        if (isClear(x, y, 100)) placeCover(x, y, 'lantern', 0.34);
      }
    } else if (theme === 'cave') {
      for (let x = 0; x < 1600; x += 64) this.worldObjects.push(this.lazyImg(x + 32, 606, 'tile-path').setDepth(-2).setDisplaySize(64, 64));
      for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++)
        this.worldObjects.push(this.lazyImg(1088 + x * 64, 768 + y * 64, 'tile-water').setDepth(-2).setDisplaySize(64, 64));
      for (let x = 0; x < 4; x++) for (let y = 0; y < 2; y++)
        this.worldObjects.push(this.lazyImg(224 + x * 64, 832 + y * 64, 'tile-farm').setDepth(-2).setDisplaySize(64, 64));
      placeCover(800, 310, 'house', 0.85);
      placeCover(1180, 860, 'bridge', 0.72);
      for (const [x, y] of [[1020, 740], [1340, 740], [1020, 960], [1340, 960]] as const) placeCover(x, y, 'tree-willow', 0.58);
      for (let i = 0; i < 12; i++) {
        const x = 90 + rnd() * 1420, y = 130 + rnd() * 840;
        if (isClear(x, y, 130)) placeCover(x, y, i % 3 === 0 ? 'tree-peach' : 'bamboo', 0.52);
      }
    } else {
      // Các map còn lại: chọn đạo cụ đúng chủ đề, thưa và thoáng quanh bãi quái/NPC.
      const propsByTheme: Record<string, string[]> = {
        tuyetvuc: ['tree-pine', 'rock'],
        chutuoc: ['tree-autumn', 'rock'],
        battlefield: ['tree-autumn', 'rock', 'stele'],
        tiencuong: ['stele', 'rock', 'lantern'],
      };
      const props = isCosmic ? ['stele', 'rock', 'lantern'] : (propsByTheme[theme] || ['tree-pine', 'rock']);
      if (isCosmic) {
        for (let i = 0; i < 4; i++) {
          const isl = this.lazyImg(200 + i * 400, 120 + (i % 2) * 50, 'island').setDepth(-0.6).setScale(0.48).setAlpha(0.88);
          this.worldObjects.push(isl);
          this.ambient.add({ targets: isl, y: isl.y + 14, duration: 2800 + i * 350, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
        }
      }
      // Viền thưa ngoài mép để định khung bản đồ mà không chắn tầm nhìn.
      for (let x = 90; x <= 1510; x += 150) {
        if (isClear(x, 125, 110)) placeCover(x, 125, props[Math.floor(rnd() * props.length)], 0.52);
        if (isClear(x, 1055, 110)) placeCover(x, 1055, props[Math.floor(rnd() * props.length)], 0.52);
      }
      for (let y = 240; y <= 940; y += 170) {
        if (isClear(70, y, 110)) placeCover(70, y, props[Math.floor(rnd() * props.length)], 0.5);
        if (isClear(1530, y, 110)) placeCover(1530, y, props[Math.floor(rnd() * props.length)], 0.5);
      }
      // Ít điểm nhấn nội địa, đảm bảo không che quái/NPC/cổng.
      let placed = 0;
      for (let i = 0; i < 36 && placed < 4; i++) {
        const x = 160 + rnd() * 1280, y = 180 + rnd() * 760;
        if (!isClear(x, y, 150)) continue;
        placeCover(x, y, props[Math.floor(rnd() * props.length)], 0.44 + rnd() * 0.12);
        placed++;
      }
      if (isClear(800, 320, 140) && !isCosmic && theme !== 'tuyetvuc') placeCover(800, 320, 'pavilion', 0.68);
    }

    // Everything else that belongs to the region: homes, trees, people, spirit animals (region.ts).
    for (const { key, x, y, scale, covers } of dress(theme, clearPoints, (x, y) => !onPath(x, y) && !isWet(theme, x, y))) {
      if (covers) { placeCover(x, y, key, scale); continue; }
      const img = this.lazyImg(x, y - 123 * scale, key).setScale(scale).setDepth(depthAt(y - FOOT)).setData('shadow', true); // figures are 246 px high
      this.worldObjects.push(img); this.idlers.push({ img, art: key, from: x * 7 % 1000 });
    }

    // Hiệu ứng hạt nhẹ đúng không khí từng bản đồ (không lạm dụng cánh hoa/cầu vồng ở mọi nơi).
    const moteColor = theme === 'tuyetvuc' ? 0xffffff : theme === 'chutuoc' ? 0xff9a4a
      : theme === 'sea' ? 0xff7088 : theme === 'battlefield' ? 0xffc478 : isCosmic ? 0x9be7ff : 0xffe9a8;
    const moteCount = theme === 'tuyetvuc' ? 28 : 18;
    for (let i = 0; i < moteCount; i++) {
      const mote = this.add.circle(rnd() * 1600, rnd() * 1100, theme === 'tuyetvuc' ? 2.8 : 2.2, moteColor, 0.7).setDepth(4.5);
      this.worldObjects.push(mote);
      const dy = theme === 'tuyetvuc' ? 120 : -46 - rnd() * 30;
      this.ambient.add({ targets: mote, y: mote.y + dy, x: mote.x + (rnd() - 0.5) * 60, alpha: 0.12,
        duration: 3600 + rnd() * 2400, repeat: -1, yoyo: theme !== 'tuyetvuc', ease: 'Sine.InOut', delay: rnd() * 2000 });
    }
    const sunColor = theme === 'tuyetvuc' ? 0xd8f0ff : theme === 'chutuoc' ? 0xff9e66 : theme === 'sea' ? 0xff8095 : 0xffdf9e;
    const glow = this.add.ellipse(800, 520, 1500, 900, sunColor, 0.06).setDepth(4.4).setBlendMode(Phaser.BlendModes.ADD);
    this.worldObjects.push(glow);
  }
  renderInhabitants(map: string) {
    const labelDepth = 8.5; // names stay above roofs and the light layer (8)
    const st: any = this.room!.state;
    st.portals.forEach((p: any) => { if (p.map !== map || !hasGate(p)) return;
      this.worldObjects.push(this.lazyImg(p.x, p.y, 'portal').setDepth(-1).setScale(0.5).setData('light', true));
      this.worldObjects.push(this.add.text(p.x, p.y - 62, '→ ' + p.label, { ...TYPE, fontSize: '18px', color: '#bff3ff', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0.5).setDepth(labelDepth));
    });
    st.npcs.forEach((n: any) => { if (n.map !== map) return;
      const art = npcArt(n);
      const img = this.lazyImg(n.x, n.y, art);
      const walks = placeOf(n.id, 0) !== undefined;
      if (!walks) this.idlers.push({ img, art, from: n.x * 7 % 1000 }); // out of step with each other
      this.worldObjects.push(img.setDepth(depthAt(n.y)).setData('shadow', !walks).setScale(0.34).setAlpha(n.id === 'npc-vuong' ? 0.6 : 1)); // the pearl's remnant soul is see-through
      const icon = this.lazyImg(0, -78, 'ui2-0').setScale(0.14);
      const name = this.add.text(0, -52, n.name, { ...TYPE, fontSize: '17px', color: '#ffe9a8', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0.5);
      const mark = this.add.text(30, -86, '!', { ...TYPE, fontSize: '24px', color: '#ffd24a', fontStyle: 'bold', stroke: '#5a3a10', strokeThickness: 3 }).setOrigin(0.5);
      const tag = this.add.container(n.x, n.y, [icon, name, mark]).setDepth(labelDepth);
      this.worldObjects.push(tag); this.bodies.set(n.id, { img, tag });
      this.tweens.add({ targets: mark, y: -94, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    });
    this.syncAllMonsters(); // quái là view sống riêng (HP cập nhật theo state), không vẽ tĩnh theo map
  }



  // ---- Đạo Ảnh: phím V đổi tạo hình, cast khi đánh ----
  showToast(text: string) {
    const t = this.add.text(this.scale.width / 2, 120, text, { ...TYPE, fontSize: '22px', color: '#ffe9a8', stroke: '#3a2a10', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(31).setScrollFactor(0);
    this.tweens.add({ targets: t, alpha: 0, duration: 1500, onComplete: () => t.destroy() });
  }
  myBody(): Phaser.GameObjects.Image | undefined {
    if (!this.room) return undefined;
    return (this.sprites.get(this.room.sessionId) as any)?.figure as Phaser.GameObjects.Image | undefined;
  }
  /** Which outfit is worn, as a string. */
  outfitKey() { const o = this.outfit; return o.kind === 'daoanh' ? `daoanh:${o.daoIdx}` : o.kind === 'donghua' ? `donghua:${o.donghuaKey}` : 'default'; }
  /** The only way to change outfit: frames of a cast drawn for the old one must not reach the screen any more. */
  wear(outfit: typeof this.outfit) { this.stopMeditate(false); this.castUntil = 0; this.castId++; this.outfit = outfit; }
  /** Returns the name of the new look. */
  cycleOutfit(): string { // mặc định -> các Đạo Ảnh đã mở (anim/cast) -> 32 tạo hình tĩnh -> quay vòng
    const owned = DAO_ANH_FORMS.map((f, i) => ({ ...f, i })).filter(f => (this.storyInfo?.daoAnh ?? ['Lâm Nghịch', 'Uyển Nhi']).includes(f.name));
    this.outfitStep = (this.outfitStep + 1) % (1 + owned.length + 32);
    const step = this.outfitStep;
    if (step >= 1 && step <= owned.length) { this.wearDaoAnh(owned[step - 1].i); return `Đạo Ảnh ${owned[step - 1].name}`; }
    if (step === 0) this.wear({ kind: 'default', daoIdx: 0, donghuaKey: '' });
    else {
      const idx = step - 1 - owned.length;
      this.wear({ kind: 'donghua', daoIdx: 0, donghuaKey: `${['donghua-huyen', 'donghua-nu'][Math.floor(idx / 16)]}-${idx % 16}` });
    }
    const look = step === 0 ? 'Tạo hình mặc định' : `Tạo hình tĩnh ${step - owned.length}/32`;
    this.showToast(look);
    this.refreshBodyFrame();
    return look;
  }
  wearDaoAnh(index: number) {
    const form = DAO_ANH_FORMS[index]; if (!form) return;
    this.wear({ kind: 'daoanh', daoIdx: index, donghuaKey: '' });
    // nạp sẵn 16 khung đi + 16 khung cast của Đạo Ảnh này (lazy, không chặn phím V)
    for (const d of ['down', 'left', 'right', 'up']) for (let i = 0; i < 4; i++) this.ensureTexture(`anim-${form.anim}-${d}-${i}`);
    for (const pose of ['attack', 'cast', 'meditate', 'life']) for (let i = 0; i < 4; i++) this.ensureTexture(`cast-${form.cast}-${pose}-${i}`);
    this.showToast(`Đạo Ảnh: ${form.name}`);
    this.refreshBodyFrame();
  }
  /** Still image of a player as they stand. Only our own outfit is known, others are drawn in the default one. */
  lookOf(player: any, isMe: boolean, dir = 'down'): string {
    if (isMe && this.outfit.kind === 'daoanh') return `anim-${DAO_ANH_FORMS[this.outfit.daoIdx].anim}-${dir}-0`;
    if (isMe && this.outfit.kind === 'donghua') return this.outfit.donghuaKey; // cao ~250px như char/anim -> cùng scale 0.34 mới ngang tầm
    const plain = `${player?.gender === 'nữ' ? 'charf' : 'char'}-${dir}-0`, dressed = dressedKey(figureCode(player?.look ?? '', player?.gender, player?.weapon), plain);
    return this.failedTex.has(dressed) ? plain : dressed;
  }
  refreshBodyFrame() { // khung đứng yên của tạo hình đang mặc (sau đổi V / hết cast / hết nộ)
    const body = this.myBody(); if (!body || this.time.now < this.rageUntil) return; // the rage shadow stays; animatePlayer() shows the outfit after it
    this.applyTexture(body, this.lookOf((this.room!.state as any).players.get(this.room!.sessionId), true, (body as any).dir), FIGURE_SCALE);
  }
  sendSkill(skill: string, ask?: Ask) {
    this.stopMeditate(false);
    this.room?.send('skill', skill);
    if (ask) { // the server answers only a miss, a heal or missing MP
      clearTimeout(this.asked?.timer);
      this.asked = { ...ask, action: skill, timer: window.setTimeout(() => { this.asked = undefined; }, 1500) };
      ask.report(ask.label, 'đã ra chiêu', true);
    }
    this.castAttack(skill === 'e' ? 'cast' : 'attack');
  }
  /** `toX`: where the target stands, once the server has named it. */
  castAttack(pose: 'attack' | 'cast', toX?: number) {
    if (this.outfit.kind === 'daoanh') { this.castPose(pose, [0, 1, 2, 3], 95, 1); return; }
    const c: any = this.room && this.sprites.get(this.room.sessionId);
    if (c && this.time.now >= this.rageUntil) this.pose(c, pose, toX === undefined ? undefined : toX < c.x ? -1 : 1);
  }
  /** Plays a pose once on a player or monster view; the same pose already running only turns around. */
  pose(who: { act?: Act; figure?: any; barW?: number }, pose: Pose, way?: 1 | -1, ms = clipMs(pose, (who.barW ?? 0) > 100 ? BOSS_SLOW : 1), still = false) {
    const { now } = this.time, running = who.act && who.act.pose === pose && now < who.act.until;
    if (running) { if (way) who.act!.way = way; return; }
    who.act = { pose, start: now, until: now + ms, way: way ?? (who.figure?.dir === 'left' ? -1 : 1), still };
  }
  /** Câu cá, trồng, hái, luyện đan thành công. Đạo Ảnh có khung vẽ sẵn: life-0..1 câu cá, life-2..3 vun trồng. */
  doChore(chore: Chore) {
    const c: any = this.room && this.sprites.get(this.room.sessionId); if (!c || c.deadAt) return;
    this.stopMeditate(false); this.lastMoveAt = this.time.now;
    const ms = CHORE_MS[chore], way = c.figure.dir === 'left' ? -1 : 1, drawn = this.outfit.kind === 'daoanh';
    if (drawn && chore === 'brew') this.castPose('cast', [0, 1, 2, 3], 210, 2);
    else if (drawn) this.castPose('life', chore === 'fish' ? [0, 1] : [2, 3], 320, chore === 'fish' ? 4 : 2);
    else this.pose(c, chore === 'fish' ? 'sit' : chore === 'brew' ? 'cast' : 'bend', way, ms, true);
    if (chore === 'pick') this.animator.motes(c.x + 30 * way, c.y + FOOT, 8, { colours: GOLD, spread: 12, delay: 350, to: () => c });
    else if (!drawn || chore === 'brew') this.animator.prop(chore, c.x, c.y, way, ms, depthAt(c.y) + 0.0005);
  }
  castPose(pose: 'attack' | 'cast' | 'life', frames: number[], frameMs: number, loops: number) {
    if (this.outfit.kind !== 'daoanh' || this.time.now < this.rageUntil) return;
    if (pose !== 'life' && this.time.now - this.lastCastAt < 280) return; // chống trùng: phím bấm + vfx server cùng một chiêu
    const body = this.myBody(); if (!body) return;
    const total = frames.length * loops;
    this.lastCastAt = this.time.now; this.castUntil = this.time.now + total * frameMs + 30;
    const form = DAO_ANH_FORMS[this.outfit.daoIdx], castId = ++this.castId, castedAs = this.outfitKey();
    for (let i = 0; i < total; i++)
      this.time.delayedCall(i * frameMs, () => { if (body.active && castFrameAllowed({ now: this.time.now, castUntil: this.castUntil, rageUntil: this.rageUntil, meditating: this.meditating, castId, liveId: this.castId, castedAs, wearing: this.outfitKey() })) this.applyTexture(body, `cast-${form.cast}-${pose}-${frames[i % frames.length]}`, FIGURE_SCALE); });
  }
  // ---- thiền định: phím X bật/tắt, hoặc tự vào khi đứng yên lâu (xem update) ----
  /** Returns what happened, for whoever asked. */
  toggleMeditate(): string {
    if (this.meditating) { this.stopMeditate(true); return 'đã đứng dậy'; }
    this.startMeditate();
    if (!this.meditating) return 'chưa thiền được lúc này';
    const text = byDevice('🧘 Thiền định · di chuyển hoặc bấm X để đứng dậy', '🧘 Thiền định · di chuyển để đứng dậy');
    this.showToast(text);
    return text;
  }
  startMeditate() {
    if (this.meditating || this.time.now < this.rageUntil) return;
    if (!this.myBody()) return;
    this.meditating = true; this.lastMeditateFrame = -1; // update() chạy khung ngồi theo thời gian
  }
  stopMeditate(refresh: boolean) {
    if (!this.meditating) return;
    this.meditating = false; this.lastMeditateFrame = -1; this.lastMoveAt = this.time.now;
    if (refresh && this.time.now >= this.rageUntil) this.refreshBodyFrame();
  }
  // ---- quái sống: HP bar/text cập nhật theo state, chết thì ẩn ----
  initMonsterViews(callbacks: any) {
    (this.room!.state as any).monsters.forEach((m: any) => this.createMonsterView(m, callbacks));
  }
  // tạo view cho 1 quái; dùng cho cả quái có sẵn lẫn quái spawn động (onAdd: boss thế giới, bí cảnh).
  // Server push quái mới rồi mới gán name/map/hp/boss nên texture/thanh HP phải refresh trong syncMonster.
  createMonsterView(m: any, callbacks: any) {
    if (!m?.id || this.monsterViews.has(m.id)) return;
    const barW = m.boss ? 116 : 68;
    const mobKey = monsterTexKey(m);
    const img = this.add.image(0, 0, '__clear').setScale(monsterScale(mobKey, m.boss)); // syncMonster() dresses it once we share its map
    const label = this.add.text(0, -53, '', { ...TYPE, fontSize: '16px', color: '#ffd0ca', stroke: '#3a1010', strokeThickness: 3 }).setOrigin(0.5);
    const hpBg = this.add.rectangle(0, -36, barW, 9, 0x2a0f0f, 0.9).setStrokeStyle(1, 0x000000, 0.6);
    const hpBar = this.add.rectangle(-barW / 2 + 1, -36, barW - 2, 6, 0x6bd96b).setOrigin(0, 0.5);
    const hpText = this.add.text(0, -23, '', { ...TYPE, fontSize: '13px', color: '#ffe9a8', stroke: '#3a1010', strokeThickness: 3 }).setOrigin(0.5);
    const c = this.add.container(m.x, m.y, [img]).setDepth(3).setVisible(false);
    // The tag is apart from the body so that it can move away from other tags, and no other monster stands in front of it.
    const stem = this.add.rectangle(0, 0, 2, 1, 0xffd0ca, 0.75).setOrigin(0.5, 0).setVisible(false);
    const tag = this.add.container(m.x, m.y, [stem, label, hpBg, hpBar, hpText]).setDepth(TAG_DEPTH).setVisible(false);
    this.monsterViews.set(m.id, { c, tag, stem, shift: 0, wantShift: 0, img, label, hpBg, hpBar, hpText, barW, mobKey: '', lastHp: m.hp, lastAlive: m.alive, tx: m.x, ty: m.y, speed: 0, way: 1, from: Math.abs(m.x) % 1000, dyingAt: 0 });
    this.syncMonster(m);
    callbacks.onChange(m, () => this.syncMonster(m)); // HP/alive/pos/name/boss đổi là cập nhật ngay
  }
  removeMonsterView(m: any) {
    const v = this.monsterViews.get(m?.id); if (!v) return;
    this.tweens.killTweensOf(v.img); v.c.destroy(); v.tag.destroy();
    this.monsterViews.delete(m.id); this.countedKillIds.delete(m.id);
  }
  syncMonster(m: any, landed = false) {
    const v = this.monsterViews.get(m.id); if (!v || !this.room) return;
    const shown = v.c.visible; // only what was on screen flinches, falls or walks; the rest appears in its place
    // Đạn còn đang bay: giữ thanh HP, chớp đỏ và cái chết tới lúc đạn chạm (tối đa 160ms).
    const wait = (this.lastHitByMonster.get(m.id)?.landAt ?? 0) - this.time.now;
    if (wait > 0 && !landed) {
      if (!v.waiting) { v.waiting = true; this.time.delayedCall(wait, () => { v.waiting = false; this.syncMonster(m, true); }); }
      return;
    }
    const me: any = this.room.state.players.get(this.room.sessionId);
    const visible = !!m.alive && !!me && m.map === me.map;
    if (m.alive) this.countedKillIds.delete(m.id); // sống lại/tái dùng id: lần chết sau được tính kill tiếp
    if (shown && v.lastAlive && !m.alive && me && m.map === me.map) {
      const hit = this.lastHitByMonster.get(m.id), mine = !!hit?.fromMe && this.time.now - hit.at < 3000;
      if (mine) this.creditOwnKill(m.id);
      v.dyingAt = this.time.now; v.act = undefined; v.loot = mine; // update() plays the death, then hides the body
      this.animator.motes(v.c.x, v.c.y, m.boss ? 60 : 22, { spread: v.img.displayHeight * 0.4, delay: 200 });
    }
    if (m.alive || m.map !== me?.map) v.dyingAt = 0;
    const mobKey = monsterTexKey(m); // quái spawn động: name/boss gán sau khi push
    if (visible && mobKey !== v.mobKey) { v.mobKey = mobKey; this.applyTexture(v.img, mobKey, monsterScale(mobKey, m.boss)); }
    v.barW = m.boss ? 116 : 68; v.hpBg.width = v.barW; v.hpBar.x = -v.barW / 2 + 1;
    const ratio = Math.max(0, Math.min(1, m.maxHp ? m.hp / m.maxHp : 0));
    v.hpBar.width = Math.max(0, (v.barW - 2) * ratio);
    v.hpBar.fillColor = ratio > 0.5 ? 0x6bd96b : ratio > 0.25 ? 0xffc46b : 0xff5a4a;
    v.hpText.setText(`${realmOfLevel(m.level)} · ${Math.max(0, Math.ceil(m.hp))}/${m.maxHp}`);
    v.label.setText(`${m.boss ? '👑 ' : ''}${m.name} Lv${m.level}`);
    const far = Math.hypot(m.x - v.c.x, m.y - v.c.y);
    if (!shown || far > 120) v.c.setPosition(m.x, m.y); // hồi sinh, đổi map: tới thẳng chỗ mới
    if (m.x !== v.tx || m.y !== v.ty) v.speed = far / SERVER_STEP_MS;
    v.tx = m.x; v.ty = m.y;
    v.c.setDepth(monsterDepth(v.c.y)); v.c.setVisible(visible || !!v.dyingAt); // chết: diễn xong mới ẩn, khác map: ẩn ngay
    if (!v.c.visible) { v.act = undefined; this.animator.rest(v.img, v.mobKey); }
    if (visible && !v.tag.visible) { this.layoutTags(); v.shift = v.wantShift; } // appears in its free place instead of sliding there
    v.tag.setVisible(visible); this.placeTag(v);
    this.nextTagLayout = 0; // it may have stepped into another tag
    if (shown && visible && m.hp < v.lastHp) { // giật mình; đang ra đòn hoặc gồng tuyệt kỹ thì chỉ chớp đỏ, không ngắt động tác
      if (v.act && v.act.pose !== 'hurt' && this.time.now < v.act.until) {
        v.img.setTint(0xff7a6b);
        this.time.delayedCall(130, () => { if (v.img.active) v.img.clearTint(); });
      } else this.pose(v, 'hurt', v.way);
    }
    v.lastHp = m.hp; v.lastAlive = m.alive;
  }
  /** The monster view a vfx message speaks of: the message carries only a name and a place. */
  monsterAt(name: string, x: number, y: number): any {
    let found: any, best = 90;
    if (this.room) for (const m of (this.room.state as any).monsters) {
      const v = this.monsterViews.get(m.id), d = Math.hypot(m.x - x, m.y - y);
      if (m.name === name && v?.c.visible && d < best) { best = d; found = v; }
    }
    return found;
  }
  /** Walks every visible monster to where the server has it, and shows the frame that fits what it is doing. */
  animateMonsters(now: number, dt: number) {
    const map = (this.room!.state as any).players.get(this.room!.sessionId)?.map;
    for (const v of this.monsterViews.values()) {
      if (!v.c.visible) continue;
      const slow = v.barW > 100 ? BOSS_SLOW : 1;
      if (v.dyingAt) {
        if (now - v.dyingAt < clipMs('death', slow)) { this.animator.play(v.img, v.mobKey, 'death', now - v.dyingAt, v.way, slow); continue; }
        v.dyingAt = 0; v.c.setVisible(false); this.animator.rest(v.img, v.mobKey);
        if (v.loot) this.collect(v.c.x, v.c.y);
        continue;
      }
      const dx = v.tx - v.c.x, dy = v.ty - v.c.y, left = Math.hypot(dx, dy), acting = v.act && now < v.act.until;
      if (left > 0.3) {
        const k = Math.min(1, v.speed * dt * 1000 / left);
        v.c.setPosition(v.c.x + dx * k, v.c.y + dy * k).setDepth(monsterDepth(v.c.y));
        this.placeTag(v); v.movedAt = now;
        if (Math.abs(dx) > 1 && !acting) v.way = dx < 0 ? -1 : 1;
      }
      v.img.y = FLOATS.has(v.mobKey) && !this.reducedMotion.matches ? Math.sin((now + v.from) / 420) * 5 - 5 : 0;
      if (acting) this.animator.play(v.img, v.mobKey, v.act.pose, now - v.act.start, v.act.way, slow);
      else if (now - (v.movedAt ?? -1e9) < 200) this.animator.play(v.img, v.mobKey, 'walk', now + v.from, v.way, slow);
      else this.animator.play(v.img, v.mobKey, 'idle', now + v.from, v.way, slow);
    }
  }
  /** Loot of an own kill: it leaves the ground once the body is gone, and we reach for it if our hands are free. */
  collect(x: number, y: number) {
    const c: any = this.room && this.sprites.get(this.room.sessionId); if (!c || c.deadAt) return;
    this.animator.motes(x, y + 20, 9, { colours: GOLD, spread: 14, to: () => c });
    const { now } = this.time;
    if (!c.movedAt && !this.autoFarm && !this.meditating && now >= this.castUntil && now >= this.rageUntil && !(c.act && now < c.act.until)) this.pose(c, 'bend', x < c.x ? -1 : 1, clipMs('bend'), true);
  }
  /** One player: riding, death, hurt, attack, chores, sitting, walking or just breathing. */
  animatePlayer(c: any, player: any, isMe: boolean, now: number) {
    const body = c.figure as Phaser.GameObjects.Image, dir = (body as any).dir || 'down', dead = player.hp <= 0;
    if (dead && !c.deadAt) {
      c.deadAt = now; c.act = undefined;
      if (isMe) { this.stopMeditate(false); this.castUntil = 0; this.lastMoveAt = now; }
      if (c.visible) this.animator.motes(c.x, c.y + 14, 26, { delay: 420, colours: GOLD });
    } else if (!dead && c.deadAt) c.deadAt = 0;
    if (player.hp < c.lastHp && !dead) {
      if (isMe) { this.stopMeditate(false); this.lastMoveAt = now; } // nobody meditates under attack
      if (!c.act || c.act.still || now >= c.act.until) this.pose(c, 'hurt');
    }
    c.lastHp = player.hp;
    if (c.act && (now >= c.act.until || (c.act.still && c.movedAt))) c.act = undefined;
    const moving = !!c.movedAt, raging = isMe && now < this.rageUntil, sitting = isMe && this.meditating;
    this.ride(c, player, moving, dead || sitting || !!c.act?.still, now); this.adorn(c, player, isMe, now);
    const plan = bodyPlan({ dead, raging, casting: isMe && this.outfit.kind === 'daoanh' && (sitting || now < this.castUntil) }), stale = needsRepaint(c.shown, plan);
    c.shown = plan;
    if (plan === 'shadow') { // giữ thân bóng tối Hắc Long Nộ; sau khi hồi sinh phải vẽ lại, không để khung chết
      if (stale) { this.applyTexture(body, 'rage-shadow', 0.15); body.setFlipX(false); }
      return;
    }
    if (plan === 'cast') { if (stale) this.lastMeditateFrame = -1; return; } // khung cast-* vẽ sẵn
    const way = dir === 'left' ? -1 : 1; let look = this.lookOf(player, isMe, dir);
    if (!this.resolvedTex.has(look)) { // still loading: face the camera meanwhile, those frames load first
      this.ensureTexture(look); look = this.lookOf(player, isMe);
      if (!this.resolvedTex.has(look)) { this.applyTexture(body, look, FIGURE_SCALE); return; }
    }
    if (stale) this.animator.rest(body, look); // revived or rage over: the still image first, in case the living frame is not baked yet
    body.setData('wantKey', look).setScale(FIGURE_SCALE); // a late load must not replace the frame below
    const face = !dead && !c.act; if (face) body.setFlipX(((body as any).diag || 0) < 0 && (dir === 'up' || dir === 'down'));
    else body.setFlipX(false);
    if (dead) this.animator.play(body, look, 'death', now - c.deadAt, way);
    else if (c.act) this.animator.play(body, look, c.act.pose, now - c.act.start, c.act.way);
    else if (sitting) this.animator.play(body, look, 'sit', now, way);
    else if (!moving || c.mountArt || c.sword.visible) this.animator.play(body, look, 'idle', now + player.name.length * 170, way);
    else if (isMe && this.outfit.kind === 'donghua') this.animator.play(body, look, 'walk', now, way);
    else { const prefix = look.replace(/-(down|left|right|up)-0$/, ''); this.applyTexture(body, `${prefix}-${dir}-${walkFrame(plainFrame(prefix), dir, Math.floor(now / 120) % 4)}`, FIGURE_SCALE); }
  }
  /** What is worn around the body: wings, ground circle, treasure and footprints. The same for every player on the map. */
  adorn(c: any, player: any, isMe: boolean, now: number) {
    if (c.look !== player.look) {
      const dressed = () => figureCode(c.look ?? '', player.gender, player.weapon), old = dressed(); c.look = player.look; c.worn = itemsOf(player.look); c.rare = isRare(parseLook(player.look)); c.wingsAt = '';
      const { canh, quang, bao } = c.worn;
      for (const w of c.wings) w.setVisible(!!canh).setTint(canh?.tint ?? 0xffffff);
      c.ring.setVisible(!!quang).setTint(quang?.tint ?? 0xffffff); c.aura.setVisible(!quang);
      this.applyTexture(c.orb, bao?.art ?? 'artifact-orb');
      if (bao) this.ensureTexture(bao.art!, () => { if (c.active && c.look === player.look) c.orb.setScale(34 / c.orb.height); }); else c.orb.setScale(1);
      if (old !== dressed()) this.unsew(old);
    }
    const own = isMe && this.outfit.kind !== 'default', dead = player.hp <= 0, dir: Dir = c.figure.dir || 'down', still = this.reducedMotion.matches;
    if (c.worn.canh) {
      const show = !dead && !own && !(isMe && now < this.rageUntil), { front, wings } = wingsFor(dir);
      if (c.wingsAt !== dir) {
        c.wingsAt = dir;
        wings.forEach((w, i) => { const img = c.wings[i]; this.applyTexture(img, w.side > 0 ? 'trang-suc/canh-phai' : 'trang-suc/canh-trai'); if (front) c.moveAbove(img, c.figure); else c.moveBelow(img, c.figure); });
      }
      const beat = still ? 0 : Math.sin(now / (c.movedAt ? 130 : 420)) * (c.movedAt ? 9 : 5);
      wings.forEach((w, i) => { c.wings[i].setVisible(show).setOrigin(w.side > 0 ? 0 : 1, 0.72).setDisplaySize(w.w, w.h).setPosition(w.x, w.y + c.figure.y).setAngle(w.angle - beat * w.side); });
    }
    if (c.worn.quang && !still) c.ring.setAlpha(0.8 + Math.sin(now / 500) * 0.2);
    if (c.rare && !dead && !still && c.visible && now > (c.nextGlow ?? 0)) { // low around the feet, so it never covers the figure
      c.nextGlow = now + 900;
      this.animator.motes(c.x, c.y + FOOT - 8, 1, { spread: 22, colours: [c.worn.canh?.tint ?? c.worn.y?.hem ?? 0xffe9a8] });
    }
    if (c.worn.dau && c.movedAt && c.visible && !dead && Math.hypot(c.x - (c.stepX ?? 0), c.y - (c.stepY ?? 0)) > 26) {
      const dx = c.x - (c.stepX ?? c.x), dy = c.y - (c.stepY ?? c.y); c.stepX = c.x; c.stepY = c.y; c.stepSide = -(c.stepSide ?? 1);
      if (Math.hypot(dx, dy) < 90) {
        const a = Math.atan2(dy, dx), print = this.lazyImg(c.x - Math.sin(a) * 6 * c.stepSide, c.y + FOOT + Math.cos(a) * 4 * c.stepSide, 'trang-suc/dau-chan').setDepth(2.9).setScale(0.36).setRotation(a - 0.45).setTint(c.worn.dau.tint ?? 0xffffff);
        this.tweens.add({ targets: print, alpha: 0, duration: 1500, delay: 300, onComplete: () => print.destroy() });
      }
    }
  }
  /** Thú cưỡi đang dùng, hoặc phi kiếm dưới chân khi có cánh và đang di chuyển. */
  ride(c: any, player: any, moving: boolean, onFoot: boolean, now: number) {
    const art = !onFoot && Object.hasOwn(MOUNT_ART, player.mount) ? MOUNT_ART[player.mount] : '', fly = !art && !onFoot && !!player.wing && moving;
    if (art !== (c.mountArt ?? '')) { c.mountArt = art; c.mount.setVisible(!!art); if (art) this.applyTexture(c.mount, art, 0.3); }
    if (art) {
      this.animator.play(c.mount, art, moving ? 'walk' : 'idle', now, c.figure.dir === 'left' ? -1 : 1);
      c.mount.y = FOOT - c.mount.displayHeight * (1 - c.mount.originY);
    }
    c.sword.setVisible(fly);
    if (fly) {
      const hover = this.reducedMotion.matches ? 0 : Math.sin(now / 200) * 2;
      c.sword.setAngle(flightAngle('fx-sword', c.figure.dir === 'left' ? -1 : 1, 0)).setTint(WING_TINT[player.wing] ?? 0xffffff).setPosition(0, FOOT - 14 + hover);
    }
    c.lift = art ? 28 : fly ? 18 : 0;
    c.figure.y = c.bob - c.lift;
  }
  /** Finds a free place for every tag on this map; update() then glides the tags there. */
  layoutTags() {
    const tags: Tag[] = [];
    for (const [id, v] of this.monsterViews) if (v.c.visible && !v.dyingAt)
      tags.push({ id, x: v.c.x, top: v.c.y + TAG_TOP, w: Math.max(v.label.width, v.barW, v.hpText.width), h: TAG_BOTTOM - TAG_TOP });
    for (const [id, shift] of spreadTags(tags, this.tagMemory)) this.monsterViews.get(id).wantShift = shift;
  }
  placeTag(v: any) {
    v.tag.setPosition(v.c.x, v.c.y + v.shift);
    // A tag that had to leave is tied to its monster by a thin line.
    const line = v.shift < 0 ? -v.shift : v.shift + TAG_TOP - 20; // up to the tag's lower edge, or from the feet down to its upper edge
    v.stem.setVisible(line > 12);
    if (line > 12) v.stem.setPosition(0, v.shift < 0 ? TAG_BOTTOM : TAG_TOP - line).setSize(2, line);
  }
  syncAllMonsters() {
    if (!this.room) return;
    (this.room.state as any).monsters.forEach((m: any) => this.syncMonster(m));
  }
  // ---- quest tracker HUD ----
  async fetchStory() {
    const token = (window as any).__auth?.token;
    if (!token) return;
    try {
      const r = await fetch('/api/progression/story', { headers: { Authorization: 'Bearer ' + token } });
      if (!r.ok) return;
      const story = await r.json();
      if (token === (window as any).__auth?.token) { this.storyInfo = story; this.updateQuestTracker(); } // not after a logout
    } catch { /* offline/guest chưa có nhân vật: tracker dùng nhiệm vụ thôn cục bộ */ }
  }
  updateQuestTracker() {
    const me: any = this.room?.state.players.get(this.room.sessionId);
    if (!this.storyInfo) { this.hud.quest('Nhiệm vụ thôn', `Gặp Trưởng thôn ở quảng trường, đứng gần rồi ${byDevice('bấm F', 'chạm Nói chuyện')}`, '', false); return; }
    const { chapter, total, current } = this.storyInfo;
    const progress = chapter === 3 ? `Đã hạ ${Math.min(5, this.sessionKills)}/5 quái từ lúc vào game`
      : chapter === 4 && me ? `Đang ở ${me.realm} tầng ${me.layer}`
      : chapter === 6 && me ? `Chiến công ${me.honor}/100` : '';
    const scene = sceneOf(chapter), giver = scene && this.npcById(scene.giver);
    this.hud.quest(`Chính tuyến ${Math.min(chapter, total)}/${total}: ${current}`, this.objective(), progress || (giver ? `Nghe chuyện: ${giver.name} ở ${scene.where}` : ''));
  }
  objective() {
    if (this.storyInfo?.chapter === 1) return `Gặp người trong thôn (đứng gần, ${byDevice('bấm F', 'chạm Nói chuyện')}), rồi mở Nhiệm vụ để nhận thưởng`;
    return this.storyInfo ? CHAPTER_OBJECTIVES[this.storyInfo.chapter - 1] || 'Đã hoàn thành chính tuyến' : '';
  }
  // ---- NPC tương tác phím F ----
  nearestNpc(): { npc: any; dist: number } | null {
    if (!this.room) return null;
    const st: any = this.room.state;
    const me: any = st.players.get(this.room.sessionId); if (!me) return null;
    let best: any = null, bestDist = 1e9;
    st.npcs.forEach((n: any) => {
      if (n.map !== baseMap(me.map)) return;
      const d = Math.hypot(n.x - me.x, n.y - me.y);
      if (d < bestDist) { bestDist = d; best = n; }
    });
    return best ? { npc: best, dist: bestDist } : null;
  }
  /** The gate or passage the player can take from here. */
  portalHere(): { portal: any; dist: number } | null {
    if (!this.room) return null;
    const st: any = this.room.state;
    const me: any = st.players.get(this.room.sessionId); if (!me) return null;
    let best: any = null, bestDist = 1e9;
    st.portals.forEach((pt: any) => {
      if (pt.map !== baseMap(me.map) || !canTake(pt, me)) return;
      const d = Math.hypot(pt.x - me.x, pt.y - me.y);
      if (d < bestDist) { bestDist = d; best = pt; }
    });
    return best ? { portal: best, dist: bestDist } : null;
  }
  interactOrTravel(ask?: Ask) { // F: đang mở thoại thì đóng; gần NPC (và gần hơn cổng) thì nói chuyện; còn lại qua cổng
    if (this.hud.talking) { const more = this.nextLine(); ask?.report(ask.label, more ? 'câu tiếp theo' : 'đã đóng hội thoại', true); return; }
    const near = this.nearestNpc(), gate = this.portalHere();
    if (this.talksFirst(near, gate)) { this.openDialogue(near.npc); ask?.report(ask.label, `đang nói chuyện với ${near.npc.name}`, true); }
    else {
      const spot = gate ? undefined : this.farmSpot();
      if (!spot) this.ask('travel', undefined, ask, 'interact');
      else if (spot.primary) void this.runFarm(spot.primary, ask?.report);
      else ask?.report(ask.label, spot.text, true); // otherwise the prompt only informs, for example how long a crop still needs
    }
  }
  /** F talks rather than travels: next to somebody, unless a gate is closer. A passage without a gate is wide enough to be used elsewhere. */
  talksFirst(near: { npc: any; dist: number } | null, gate: { portal: any; dist: number } | null): near is { npc: any; dist: number } {
    return !!near && near.dist <= 115 && (!gate || !hasGate(gate.portal) || near.dist <= gate.dist);
  }
  farmSpot() {
    const me: any = this.room?.state.players.get(this.room.sessionId);
    return me && baseMap(me.map) === FARM_MAP ? this.farm.spot(this.pos.x, this.pos.y) : undefined;
  }
  async runFarm(action: FarmAction, report: Report = logReport) {
    if (this.farmBusy) return; // a second press would act on what the first one is about to change
    this.farmBusy = true;
    this.farm.used(action);
    if (!await runAction('Nông trại', action.path, action.body, report) && report === logReport) this.showToast('Chưa làm được, xem lý do trong khung chat');
    this.farmBusy = false;
  }
  openDialogue(npc: any) {
    this.dialogueNpcId = npc.id;
    this.startTalk(npc, npc.dialogue || '…');
    this.hud.prompt('');
    this.stopMeditate(true);
    this.room?.send('npcTalk', { npcId: npc.id }); // server trả thoại + thưởng lần đầu qua onMessage('npcTalk')
  }
  talk = { npc: undefined as any, lines: [] as Line[], at: 0, reward: '' };
  /** The greeting comes from the server, what follows from story-lines.ts. */
  startTalk(npc: any, greeting: string) {
    const lines = linesFor(npc.id, greeting, this.storyInfo?.chapter ?? 0);
    this.talk = { npc, lines, at: 0, reward: '' };
    warmPortraits(lines.map(l => [lookOfSpeaker(l.by ?? npc.id)?.face ?? '', l.mood]));
    this.drawTalk();
  }
  drawTalk() {
    const { npc, lines, at, reward } = this.talk, line = lines[at], id = line.by ?? npc.id;
    const who = id === npc.id ? npc : id === 'uyen-nhi' ? { name: 'Uyển Nhi', role: 'Đan sư Cửu Tiêu Tông' } : this.npcById(id) ?? npc;
    const look = lookOfSpeaker(id), last = at === lines.length - 1;
    this.hud.talk({ name: who.name, role: who.role || '', realm: look?.realm ?? '', face: look?.face, mood: line.mood, line: line.text, more: !last,
      reward: at === 0 ? reward : '', step: last && this.storyInfo ? `${this.storyInfo.current}: ${this.objective()}` : '' });
  }
  /** Returns false when the conversation is over and closes. */
  nextLine(): boolean {
    if (!this.hud.talking) return false;
    if (this.talk.at >= this.talk.lines.length - 1) { this.closeDialogue(); return false; }
    this.talk.at++; this.drawTalk(); return true;
  }
  npcById(id: string): any { let found: any; this.room?.state && (this.room.state as any).npcs.forEach((n: any) => { if (n.id === id) found = n; }); return found; }
  onNpcTalk(m: any) {
    if (!m) return;
    const open = this.hud.talking && m.npcId === this.dialogueNpcId;
    if (m.error) {
      if (open) { this.talk.lines = [{ mood: 'lanh', text: m.error === 'too_far' ? 'Hãy lại gần hơn rồi nói chuyện.' : String(m.error) }]; this.talk.at = 0; this.drawTalk(); }
      return;
    }
    const reward = m.reward ? `+${m.reward.spiritStones} Linh Thạch, +${m.reward.cultivation} tu vi` : '';
    if (open && reward) { this.talk.reward = `Quà gặp mặt: ${reward}`; this.drawTalk(); }
    if (m.reward) this.showToast(`${m.name}: ${reward}`);
    void this.fetchStory(); // gặp NPC có thể mở bước chính tuyến tiếp theo
  }
  closeDialogue() { this.dialogueNpcId = ''; this.hud.endTalk(); }
  updateInteractPrompt() {
    if (!this.room) return;
    const near = this.nearestNpc(), gate = this.portalHere();
    if (this.hud.talking) { // đi xa NPC đang thoại thì tự đóng
      if (near && near.npc.id === this.dialogueNpcId && near.dist <= 175) { this.hud.choices([]); return; }
      this.closeDialogue();
    }
    const talk = this.talksFirst(near, gate), leave = gate && `${hasGate(gate.portal) ? 'Qua cổng' : 'Đi'} tới ${gate.portal.label}`;
    const spot = talk || gate ? undefined : this.farmSpot();
    if (talk && gate && !hasGate(gate.portal)) this.hud.choices([{ label: leave! }], () => this.ask('travel', undefined, undefined, 'interact')); // F is taken by the talk
    else this.hud.choices(spot?.choices ?? [], i => void this.runFarm(spot!.choices[i]));
    if (talk) this.hud.prompt(`Nói chuyện với ${near.npc.name}`);
    else if (leave) this.hud.prompt(leave);
    else this.hud.prompt(spot?.text ?? '', !!spot && !spot.primary);
  }
  tickClock() {
    this.farm.tick();
    const now = this.clock.now(), gameMin = Math.floor(this.clock.hour() * 60);
    const hh = Math.floor(gameMin / 60), mm = gameMin % 60;
    const phase = hh < 5 ? 'Đêm' : hh < 11 ? 'Sáng' : hh < 17 ? 'Chiều' : hh < 20 ? 'Hoàng hôn' : 'Đêm';
    if (this.sky.tick(now)) { this.lighting.tint = WEATHER_TINT[this.sky.now]; (window as any).__sysLog?.(`Thời tiết đổi: ${WEATHER_NAMES[this.sky.now]}`); }
    this.hud.time(`${phase}, ${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}`, WEATHER_NAMES[this.sky.now]);
    if (this.lighting.awake) this.lighting.awake = housesAwake(now);
    this.lighting.tick(now);
    document.body.classList.toggle('dem', this.lighting.now.lamp > 0.6); // the interface turns dark with the world
  }
  drawMinimap() {
    const st: any = this.room?.state, me: any = st?.players.get(this.room!.sessionId); if (!me) return;
    let boss: any, near = 760;
    st.monsters.forEach((m: any) => { const d = m.boss && m.alive && m.map === me.map ? Math.hypot(m.x - me.x, m.y - me.y) : near; if (d < near) { near = d; boss = m; } });
    this.hud.boss(boss);
    const painted = me.map === 'village' ? 'village/ground' : `nen/${themeOf(me.map)}`; // the map shows the ground we walk on, once it is loaded
    const image = baseMap(me.map) === FARM_MAP ? this.farm.ground : this.textures.exists(painted) ? this.textures.get(painted).getSourceImage() as HTMLImageElement : undefined;
    const things = (this.worldObjects as any[]).filter(o => o.getData?.('art')).map((o): Thing => ({ art: o.getData('art').replace(/^\w+\//, ''), x: o.x, y: o.y }));
    this.hud.minimap(me, st, `${me.map} ${things.length} ${!!image}`, (w, h) => sketch(w, h, groundColour(me.map), things, image));
  }
  toggleMusic() {
    if (this.musicOn) { this.musicOn = false; clearInterval(this.musicTimer); this.audioCtx?.close(); this.audioCtx = undefined; return; }
    this.musicOn = true;
    const ctx = new AudioContext(); this.audioCtx = ctx;
    const scale = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]; // ngũ cung
    let step = 0;
    const pluck = () => {
      if (!this.musicOn) return;
      const notes = [0, 2, 4, 3, 5, 4, 2, 1, 0, 4, 5, 7, 5, 4, 2, 0];
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.value = scale[notes[step % notes.length]];
      gain.gain.setValueAtTime(0.14, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
      osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 1.5);
      if (step % 4 === 0) { const bass = ctx.createOscillator(), bg = ctx.createGain();
        bass.type = 'sine'; bass.frequency.value = 130.8; bg.gain.setValueAtTime(0.08, ctx.currentTime);
        bg.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);
        bass.connect(bg).connect(ctx.destination); bass.start(); bass.stop(ctx.currentTime + 2.3); }
      step++;
    };
    pluck(); this.musicTimer = window.setInterval(pluck, 620);
  }
  effects = new EffectBudget(savedEffects());
  skillFx = new SkillFx(this, (x, y, key) => this.lazyImg(x, y, key), (x, y, color, n) => this.burst(x, y, color, n));
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  /** Decorative tweens go through here, so they stop and start with the OS setting (followed in create()). */
  ambient = new Ambient<object, Phaser.Tweens.Tween>({ add: config => this.tweens.add(config) }, this.reducedMotion.matches);
  playVfx(v: any) {
    const { main: color, pale } = ELEMENTS[elementOf(v.weapon)];
    const ult = v.skill === 'r';
    if (v.from && v.from === this.myName) { // cast attack/cast của Đạo Ảnh đang mặc (kể cả treo máy/nút cảm ứng)
      this.castAttack(['normal', 'q', 'w', 'r'].includes(v.skill) ? 'attack' : 'cast', v.tx === v.x ? undefined : v.tx);
      this.hud.cooldown(v.skill); this.autoFarm?.used(v.skill, performance.now());
      // From Nguyên Anh, so the early realms stay small. Full screen, so only for a hit the player asked for, and after the skill itself has been seen.
      if (ult && !this.autoFarm && tierOf(v.realm) >= 3) this.time.delayedCall(1900, () => { if (this.room) this.rageMode(); });
    }
    if (v.dmg > 0 && !v.pvp && v.target) this.recordMonsterHit(v);
    if (v.from !== this.myName) this.poseCaster(v);
    if (v.skill === 'telegraph') {
      const duration = Math.max(500, Number(v.warningMs) || 2500), boss = this.monsterAt(v.from, v.x, v.y);
      this.skillFx.warn(v.x, v.y, v.radius, duration, v.skillName, () => !boss?.dyingAt, this.reducedMotion.matches);
      return;
    }
    // skill name banner; the plain blow of a monster comes every second and needs no name
    const byMob = v.skill === 'normal' && !!this.monsterAt(v.from, v.x, v.y);
    if (!byMob) {
      const banner = this.add.text(v.x, v.y - 78, v.skillName, { ...TYPE, fontSize: ult ? '24px' : '17px', color: '#ffe9a8', stroke: '#3a2a10', strokeThickness: 4 }).setOrigin(0.5).setDepth(20);
      this.tweens.add({ targets: banner, y: v.y - 112, alpha: 0, duration: 1100, onComplete: () => banner.destroy() });
    }
    const mine = !!v.from && v.from === this.myName;
    const plan = planFor(v.skill, v.realm, this.effects.lean(this.time.now, this.game.loop.actualFps, mine), mine);
    const cast: Cast = { x: v.x, y: v.y, tx: v.tx, ty: v.ty, main: color, pale, phantom: v.weapon === 'Kiếm' ? 'chieu/sword' : weaponIcons(v.weapon)[2] };
    this.skillFx.around(cast, plan);
    if (v.skill !== 'e' && v.skill !== 'artifact' && !v.radius) this.skillFx.slash(cast, plan.scale);
    if (v.skill === 'e' || v.skill === 'artifact') { // heal / artifact glow column
      const heal = this.lazyImg(v.x, v.y - 40, 'fx-heal').setDepth(15).setScale(0.75);
      this.tweens.add({ targets: heal, y: v.y - 90, alpha: 0, duration: 850, onComplete: () => heal.destroy() });
      const col = this.add.graphics().setDepth(6);
      col.fillStyle(0x8affb0, 0.35).fillRect(v.x - 22, v.y - 90, 44, 120);
      col.fillStyle(0xffffff, 0.5).fillRect(v.x - 8, v.y - 90, 16, 120);
      this.tweens.add({ targets: col, alpha: 0, duration: 800, onComplete: () => col.destroy() });
      this.shockwave(v.tx, v.ty + 18, color, 84);
      this.damageText(v.tx, v.ty, v.dmg, false);
      return;
    }
    if (v.radius) { this.skillFx.endWarning(v.x, v.y); this.impact(v, color, plan.scale); return; } // tuyệt kỹ boss nổ ngay tại chỗ, không có đạn bay
    // đạn bay tới mục tiêu; viên đầu tiên chạm thì mới nổ và hiện sát thương
    this.skillFx.phantoms(cast, plan);
    const n = plan.trail && (ult || v.skill === 'w') ? 3 : 1, flight = flightMs(v.tx - v.x, v.ty - v.y);
    const fxKey = v.weapon === 'Đao' || v.weapon === 'Quyền' ? 'fx-fireball'
      : v.weapon === 'Trượng' || v.weapon === 'Quạt' ? 'fx-ice' : 'fx-sword';
    for (let i = 0; i < n; i++) {
      const spread = (i - (n - 1) / 2) * 26, tx = v.tx + spread * 0.3, ty = v.ty - 16 + spread * 0.2;
      const proj = this.lazyImg(v.x, v.y - 20, fxKey).setDepth(15).setScale(0.3 + plan.tier * 0.05).setAngle(flightAngle(fxKey, tx - v.x, ty - v.y + 20));
      const trail = plan.trail && this.time.addEvent({ delay: 28, repeat: 9, callback: () => {
        const ghost = this.add.circle(proj.x, proj.y, 5, color, 0.55).setDepth(14);
        this.tweens.add({ targets: ghost, alpha: 0, scale: 0.2, duration: 260, onComplete: () => ghost.destroy() }); } });
      if (trail) proj.once('destroy', () => trail.destroy());
      this.tweens.add({ targets: proj, x: tx, y: ty, duration: flight + i * 45, ease: 'Quad.In',
        onComplete: () => { proj.destroy(); if (i === 0) this.impact(v, color, plan.scale); else this.burst(v.tx, v.ty - 14, color, 6); } });
    }
  }
  /** The monster or the other player behind a vfx message moves with it. */
  poseCaster(v: any) {
    const way = v.tx < v.x ? -1 : 1, mob = this.monsterAt(v.from, v.x, v.y);
    if (mob && !mob.dyingAt) {
      if (v.skill === 'telegraph') this.pose(mob, 'charge', mob.way, Math.max(500, Number(v.warningMs) || 2500));
      else if (v.radius || mob.act?.pose !== 'charge' || this.time.now >= mob.act.until) { // an ordinary blow does not break the wind-up
        if (!v.radius) mob.way = way;
        mob.act = undefined;
        this.pose(mob, 'attack', mob.way, clipMs('attack', mob.barW > 100 ? BOSS_SLOW : 1));
      }
      return;
    }
    (this.room?.state as any)?.players.forEach((p: any, id: string) => {
      const c: any = this.sprites.get(id);
      if (c && p.name === v.from && Math.hypot(p.x - v.x, p.y - v.y) < 90) this.pose(c, ['normal', 'q', 'w', 'r'].includes(v.skill) ? 'attack' : 'cast', v.tx === v.x ? undefined : way);
    });
  }
  /** Everything that belongs to the moment of contact. */
  impact(v: any, color: number, scale = 1) {
    const tier = tierOf(v.realm);
    const ult = v.skill === 'r', me = this.room && (this.room.state as any).players.get(this.room.sessionId);
    this.burst(v.tx, v.ty - 14, color, ult ? 26 : 12);
    if (v.radius) for (let i = 0; i < 3; i++) this.shockwave(v.tx, v.ty, color, v.radius, i * 110, 1); // phủ đúng vùng đỏ đã báo
    else for (let i = 0; i < (ult ? 3 : 1); i++) this.shockwave(v.tx, v.ty + 18, color, 84, i * 110);
    // Quái đứng sát đánh mỗi 1,1 giây: ảnh nhỏ thôi, để còn thấy nhân vật.
    const byMob = !ult && !v.pvp && !!this.room && [...(this.room.state as any).monsters].some((m: any) => m.name === v.from);
    const light = v.skill === 'normal' && !v.pvp; // small and short as well, so the target is seen flinching or falling
    const bigFx = this.lazyImg(v.tx, v.ty - (byMob ? 4 : light ? 14 : 60), hitFx(v.weapon, v.skill)).setDepth(15).setScale(byMob ? 0.14 : (ult ? 0.95 : light ? 0.32 : 0.6) * scale).setAlpha(0.96);
    this.tweens.add({ targets: bigFx, alpha: 0, scale: bigFx.scale * 1.22, angle: v.weapon === 'Quạt' ? 120 : 0, duration: byMob ? 300 : light ? 380 : 720, onComplete: () => bigFx.destroy() });
    // mỗi vũ khí chỉ thêm một điểm nhấn, để còn thấy mục tiêu
    if (v.weapon === 'Đao' && v.skill === 'w') {
      const pillar = this.lazyImg(v.tx, v.ty - 70, 'fx-pillar').setDepth(15).setScale(0.6).setAlpha(0.95);
      this.tweens.add({ targets: pillar, alpha: 0, scaleY: pillar.scaleY * 1.18, duration: 620, onComplete: () => pillar.destroy() });
    }
    if (ult && v.weapon === 'Thương') {
      const bolt = this.lazyImg(v.tx, v.ty - 110, 'fx-lightning').setDepth(16).setScale(0.9);
      this.tweens.add({ targets: bolt, alpha: 0, duration: 480, onComplete: () => bolt.destroy() });
    }
    if (ult && v.weapon === 'Kiếm') for (let i = 0; i < 3 + tier * 2; i++) { // mưa phi kiếm giáng xuống mục tiêu
      const sx = v.tx - 60 + (Math.random() - 0.5) * 220, sy = v.ty - 340 - Math.random() * 120;
      const sword = this.lazyImg(sx, sy, 'fx-sword').setDepth(16).setScale(0.5).setAngle(flightAngle('fx-sword', 60, v.ty - 10 - sy));
      this.tweens.add({ targets: sword, x: sx + 60, y: v.ty - 10, alpha: 0.15, duration: 300 + Math.random() * 160, delay: i * 40,
        onComplete: () => { sword.destroy(); this.burst(sx + 60, v.ty - 8, color, 5); } });
    }
    // Chớp và rung chỉ dành cho chiêu của mình hoặc boss ở gần, và tắt theo cài đặt giảm chuyển động.
    const mine = !!v.from && v.from === this.myName, nearBoss = !!v.radius && !!me && Math.hypot(me.x - v.tx, me.y - v.ty) < 650;
    if (ult && ((mine && tier >= 3) || nearBoss) && !this.reducedMotion.matches) {
      const glow = this.add.rectangle(this.scale.width / 2, 400, MAX_VIEW_W, 800, 0xfff0c8, 0.2).setDepth(27).setScrollFactor(0); // camera flash is opaque and hid the fight
      this.tweens.add({ targets: glow, alpha: 0, duration: 200, onComplete: () => glow.destroy() });
      this.cameras.main.shake(220, 0.006);
    }
    if (!v.radius) this.damageText(v.tx, v.ty, v.dmg, ult);
    else if (me) (this.room!.state as any).players.forEach((p: any) => { // chiêu vùng: số hiện trên người đứng trong vùng
      if (p.map === me.map && Math.hypot(p.x - v.tx, p.y - v.ty) < v.radius) this.damageText(p.x, p.y, v.dmg, true);
    });
  }
  /** Ground ring growing to `radius`; flat 0.4 matches the ground's perspective, 1 matches a round danger zone. */
  shockwave(x: number, y: number, color: number, radius: number, delay = 0, flat = 0.4) {
    const ring = this.add.graphics({ x, y }).setDepth(13).setScale(0.24);
    ring.lineStyle(6, color, 0.9).strokeEllipse(0, 0, radius * 2, radius * 2 * flat);
    this.tweens.add({ targets: ring, scale: 1, alpha: 0, duration: 520, delay, ease: 'Quad.Out', onComplete: () => ring.destroy() });
  }
  damageText(x: number, y: number, dmg: number | undefined, big: boolean) {
    if (!dmg) return;
    const text = this.add.text(x, y - 56, dmg < 0 ? '+' + -dmg : '-' + dmg,
      { fontSize: big ? '28px' : '20px', color: dmg < 0 ? '#8affb0' : '#ffd24a', stroke: '#5a2a10', strokeThickness: 4 }).setOrigin(0.5).setDepth(21);
    this.tweens.add({ targets: text, y: y - 96, alpha: 0, duration: 950, delay: 220, onComplete: () => text.destroy() });
  }
  // vfx không có cờ killed. Tin nhắn vfx tới trước patch state (cùng socket, patch theo nhịp)
  // nên HP quái lúc nhận vfx là HP trước đòn: dmg >= HP nghĩa là đòn kết liễu của người ra đòn.
  // Ghi lại đòn gần nhất cho từng quái để syncMonster bù khi quái chết mà HP client chưa kịp trừ đòn trước.
  recordMonsterHit(v: any) {
    if (!this.room) return;
    const me: any = this.room.state.players.get(this.room.sessionId); if (!me) return;
    let target: any = null, best = 1e9;
    (this.room.state as any).monsters.forEach((m: any) => {
      if (m.map !== me.map || m.name !== v.target) return;
      const d = Math.hypot(m.x - v.tx, m.y - v.ty);
      if (d < best) { best = d; target = m; }
    });
    if (!target || best > 80) return;
    const fromMe = !!v.from && v.from === this.myName;
    const now = this.time.now, pending = this.lastHitByMonster.get(target.id)?.landAt ?? 0;
    this.lastHitByMonster.set(target.id, { fromMe, at: now, landAt: pending > now ? pending : now + flightMs(v.tx - v.x, v.ty - v.y) });
    if (fromMe && (!target.alive || target.hp <= 0 || v.dmg >= target.hp)) this.creditOwnKill(target.id);
  }
  creditOwnKill(monsterId: string) { // chỉ quái do chính mình hạ, mỗi lần chết tính 1
    if (this.countedKillIds.has(monsterId)) return;
    this.countedKillIds.add(monsterId);
    this.sessionKills++;
    this.updateQuestTracker();
  }
  burst(x: number, y: number, color: number, n: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 56;
      const spark = this.add.circle(x, y, 2 + Math.random() * 3, i % 3 ? color : 0xffffff).setDepth(16);
      this.tweens.add({ targets: spark, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 18, alpha: 0, duration: 420 + Math.random() * 260, onComplete: () => spark.destroy() });
    }
    const ring = this.add.graphics().setDepth(15);
    ring.setPosition(x, y).lineStyle(3, color, 0.9).strokeCircle(0, 0, 12); // vẽ quanh gốc để scale không đẩy vòng đi
    this.tweens.add({ targets: ring, scaleX: 3.2, scaleY: 3.2, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
  }
  async connect() {
    const wsUrl = import.meta.env.VITE_COLYSEUS_URL || `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`;
    const client = new Client(wsUrl);
    let room: Room | undefined;
    while (!room) {
      const auth: any = (window as any).__auth || await new Promise(r => window.addEventListener('cuutieu-login', () => r((window as any).__auth), { once: true }));
      try { room = await client.joinOrCreate('world', { name: auth.name, weapon: auth.weapon, token: auth.token }); }
      catch (e) { window.dispatchEvent(new CustomEvent('cuutieu-join-error', { detail: 'Không vào được thế giới: ' + ((e as Error).message || 'máy chủ không phản hồi') })); }
    }
    room.onMessage('vfx', (v: any) => this.playVfx(v));
    room.onMessage('gain', (m: any) => this.autoFarm?.gain(m));
    room.onMessage('npcTalk', (m: any) => this.onNpcTalk(m));
    room.onMessage('syncState', () => { this.updateQuestTracker(); void this.fetchStory(); });
    room.onMessage('toast', (m: any) => (window as any).__sysLog?.(String(m)));
    room.onMessage('result', (m: any) => this.onResult(m));
    room.onMessage('chat', (m: any) => (window as any).__chatLog?.(m.from, m.text));
    room.onDrop(() => { this.stopWalk(); this.showToast('Mất kết nối, đang thử lại…'); (window as any).__sysLog?.('Mất kết nối, đang thử lại…'); });
    room.onReconnect(() => this.showToast('Đã kết nối lại'));
    room.onLeave((_code: number, reason?: string) => {
      this.stopAuto(); this.stopWalk();
      this.room = undefined;
      window.dispatchEvent(new CustomEvent('cuutieu-lost', { detail: reason || 'Đã mất kết nối với máy chủ. Tiến trình đã lưu tới lần đồng bộ gần nhất.' }));
    });
    const { sessionId } = room;
    while (!(room.state as any)?.players?.get(sessionId)) await new Promise<void>(r => room.onStateChange.once(() => r()));
    this.room = room;
    const me: any = (room.state as any).players.get(sessionId);
    this.pos = { x: me.x, y: me.y }; this.posMap = me.map;
    this.clock.sync((room.state as any).time, (room.state as any).timeSpeed);
    this.renderWorld(me.map);
    if (this.pendingSyncState) { this.pendingSyncState = false; room.send('syncState'); }
    const callbacks = Callbacks.get(room) as any;
    callbacks.listen('time', (time: number) => this.clock.sync(time, (room.state as any).timeSpeed));
    this.myName = me.name; this.lastMoveAt = this.time.now;
    // quái spawn động sau khi vào game (boss thế giới/bí cảnh): onAdd tạo view HP ngay khi xuất hiện
    callbacks.onAdd('monsters', (m: any) => this.createMonsterView(m, callbacks));
    callbacks.onRemove('monsters', (m: any) => this.removeMonsterView(m));
    this.initMonsterViews(callbacks); this.syncAllMonsters();
    for (const key of [...Object.values(HIT_FX[me.weapon] ?? {}), HIT_FX['Quyền'].normal, HIT_FX['Đao'].r, ...SkillFx.ART]) this.ensureTexture(key); // chiêu của mình, đòn quái, tuyệt kỹ boss
    void this.fetchStory(); void this.countPills();
    let lastMap = me.map;
    const refreshHud = () => {
      if (this.room !== room) return; // a last patch after logging out
      if (me.hp <= 0 || me.map !== lastMap) this.stopWalk(); // here and not in update(), which sleeps in a hidden tab
      if (me.map !== lastMap) { lastMap = me.map; this.renderWorld(me.map); }
      this.hud.update(me);
      const stop = this.autoFarm && this.autoStop(me); if (stop) this.stopAuto(stop); // here and not in update(), which sleeps while the tab is hidden
      this.updateQuestTracker(); this.syncAllMonsters();
    };
    refreshHud(); this.hud.show(); this.drawMinimap(); callbacks.onChange(me, refreshHud);
    callbacks.onAdd('players', (player: any, id: any) => {
      const isMe = id === sessionId;
      const body = this.lazyImg(0, 0, this.lookOf(player, isMe)).setScale(FIGURE_SCALE);
      const label = this.add.text(0, -42, player.name, { ...TYPE, fontSize: '17px', color: '#fff', stroke: '#10241a', strokeThickness: 3 }).setOrigin(0.5);
      const aura = this.lazyImg(0, 34, 'aura');
      const orb = this.lazyImg(30, -18, 'artifact-orb');
      const ring = this.lazyImg(0, FOOT, 'trang-suc/phap-tran').setScale(0.34).setVisible(false), wings = [0, 1].map(() => this.add.image(0, 0, '__clear').setVisible(false));
      const mount = this.add.image(0, 0, '__clear').setVisible(false), sword = this.lazyImg(0, FOOT, 'fx-sword').setScale(0.42).setVisible(false);
      const c = this.add.container(player.x, player.y, [aura, ring, sword, ...wings, body, mount, orb]).setDepth(5); // the rider sits behind the mount's head
      Object.assign(c, { figure: body, mount, sword, aura, ring, wings, orb, look: '', worn: {}, lift: 0, bob: 0, lastHp: player.hp, deadAt: 0 });
      label.setDepth(TAG_DEPTH); (c as any).label = label; // apart from the body, so the night does not darken it
      this.tweens.add({ targets: orb, y: -26, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.tweens.add({ targets: aura, alpha: 0.45, scaleX: 1.12, duration: 1100, yoyo: true, repeat: -1 });
      this.sprites.set(id, c);
      if (isMe) this.cameras.main.startFollow(c, true, 0.08, 0.08);
      let px0 = player.x, py0 = player.y;
      const animate = () => {
        const dx = player.x - px0, dy = player.y - py0; px0 = player.x; py0 = player.y;
        const moving = Math.abs(dx) + Math.abs(dy) > 0.5 && Math.hypot(dx, dy) < 200; // farther is a gate or a revival, not a step
        const diag = Math.abs(dx) > 0.5 && Math.abs(dy) > 0.5; // 8 hướng: 4 chính + 4 chéo
        const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
        if (moving) { (body as any).dir = dir; (body as any).diag = diag ? Math.sign(dx) : 0; }
        (c as any).bob = moving ? Math.sin(this.time.now / 90) * 2 : 0;
        body.rotation = moving ? Math.sin(this.time.now / 110) * 0.03 + ((body as any).diag || 0) * 0.05 : 0;
        (c as any).movedAt = moving ? this.time.now : 0; // animatePlayer() picks the frame
        body.setTint(isMe ? 0xffffff : 0xd8e4ff);
        (c as any).tx = player.x; (c as any).ty = player.y;
      };
      (c as any).animate = animate; callbacks.onChange(player, animate);
    });
    callbacks.onRemove('players', (p: any, id: any) => { const c: any = this.sprites.get(id); c?.label.destroy(); c?.destroy(); this.sprites.delete(id); this.unsew(figureCode(c?.look ?? '', p.gender, p.weapon)); });
  }
  rageUntil = 0; dragonImg?: Phaser.GameObjects.Image;
  rageMode() {
    if (!this.room || this.time.now < this.rageUntil) return;
    for (let i = 0; i < 4; i++) this.ensureTexture(`rage-face-${i}`);
    for (let i = 0; i < 8; i++) this.ensureTexture(`critfx-${i}`);
    this.ensureTexture('black-dragon'); this.ensureTexture('rage-shadow');
    this.rageUntil = this.time.now + 9000;
    const cx = this.scale.width / 2;
    // Chỉ chớp tối nhẹ trong thoáng chốc và hiện cut-in nhỏ ở góc trái để không che vùng đỏ của boss
    const dim = this.add.rectangle(cx, 400, MAX_VIEW_W, 800, 0x0a0014, 1).setAlpha(0).setDepth(28).setScrollFactor(0);
    this.tweens.add({ targets: dim, alpha: 0.16, duration: 160, yoyo: true, hold: 180, onComplete: () => dim.destroy() });
    const face = this.lazyImg(118, 250, 'rage-face-0').setDepth(30).setScrollFactor(0).setScale(0.34).setAlpha(0);
    const label = this.add.text(118, 336, 'HẮC LONG NỘ', { ...TYPE, fontSize: '20px', color: '#d8a6ff', fontStyle: 'bold', stroke: '#140024', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(31).setScrollFactor(0).setAlpha(0);
    this.tweens.add({ targets: [face, label], alpha: 0.94, duration: 160 });
    [1, 2, 3].forEach((stage, i) => this.time.delayedCall(220 * (i + 1), () => {
      this.applyTexture(face, `rage-face-${stage}`);
      if (!this.reducedMotion.matches) this.cameras.main.shake(90, 0.0025);
      const fx = this.lazyImg(118, 250, `critfx-${stage + 3}`).setDepth(29).setScrollFactor(0).setScale(0.65).setAlpha(0.75);
      this.tweens.add({ targets: fx, alpha: 0, scale: 0.95, duration: 300, onComplete: () => fx.destroy() });
    }));
    this.time.delayedCall(950, () => this.tweens.add({ targets: [face, label], alpha: 0, duration: 280,
      onComplete: () => { face.destroy(); label.destroy(); } }));
    // rồng đen bao quanh người + thân ảnh bóng tối
    const me = this.sprites.get(this.room!.sessionId);
    if (me) {
      this.dragonImg?.destroy();
      this.dragonImg = this.lazyImg(me.x, me.y - 20, 'black-dragon').setDepth(7).setScale(0.34).setAlpha(0);
      this.tweens.add({ targets: this.dragonImg, alpha: 0.96, scale: 0.42, duration: 700, ease: 'Back.Out' });
      const body = (me as any).figure as Phaser.GameObjects.Image;
      if (body) this.applyTexture(body, 'rage-shadow', 0.15);
      this.time.delayedCall(9000, () => {
        if (body?.active) this.refreshBodyFrame(); // hết nộ: trả về tạo hình/Đạo Ảnh đang mặc
        if (this.dragonImg) this.tweens.add({ targets: this.dragonImg, alpha: 0, scale: 0.2, duration: 500,
          onComplete: () => this.dragonImg?.destroy() });
      });
    }
  }
  update(_time: number, deltaMs: number) {
    if (!this.room) return;
    const players = (this.room.state as any).players, self: any = players.get(this.room.sessionId);
    const me = this.sprites.get(this.room.sessionId); if (!me || !self) return;
    const now = this.time.now, dt = Math.min(deltaMs, 100) / 1000;
    if (now > this.nextPromptCheck) { this.nextPromptCheck = now + 160; this.updateInteractPrompt(); }
    const joy = (window as any).__joy || { x: 0, y: 0 }, held = this.heldKeys.axis();
    let dx = held.x + joy.x, dy = held.y + joy.y;
    if (dx || dy) this.stopWalk(); // keys and the stick win over a clicked spot
    const way = this.walk.heading(this.pos, self.speed * dt);
    if (way && !this.walk.goal) this.stopWalk(); // this step arrives
    if (self.hp <= 0) { dx = 0; dy = 0; this.pos = { x: self.x, y: self.y }; } // trọng thương: nằm yên chờ hồi sinh
    else if (way) { dx = way.x; dy = way.y; if (this.autoFarm) this.runAuto(self, true); } // auto-farm yields and goes on after the arrival
    else if (this.autoFarm) {
      const step = this.runAuto(self, Math.hypot(dx, dy) > 0.05); // no walking of its own while the player steers
      dx += step.dx; dy += step.dy;
    }
    // Dự đoán vị trí của mình theo đúng tốc độ server cấp; server lệch quá xa (qua cổng, hồi sinh) thì theo server.
    const input = Math.hypot(dx, dy), movingInput = input > 0.05;
    if (self.map !== this.posMap || Math.hypot(self.x - this.pos.x, self.y - this.pos.y) > 160
      || (!movingInput && now - this.lastMoveAt > 400)) { this.pos = { x: self.x, y: self.y }; this.posMap = self.map; }
    if (movingInput) {
      const step = self.speed * dt / Math.max(1, input);
      this.pos = clampToWalk({ x: this.pos.x + dx * step, y: this.pos.y + dy * step });
    }
    // 60 ms một gói, và gửi tiếp cho tới khi server bắt kịp vị trí dừng.
    if (now >= this.nextSendAt && Math.hypot(self.x - this.pos.x, self.y - this.pos.y) > 0.5) { this.nextSendAt = now + 60; this.room.send('move', this.pos); }
    this.animator.tick(now);
    this.animateMonsters(now, dt);
    for (const { img, art, from } of this.idlers) if (img.active) this.animator.play(img, art, 'idle', now + from);
    const ease = 1 - Math.pow(0.65, dt * 60); // cùng độ mượt ở mọi tần số quét
    this.sprites.forEach((c: any, id) => {
      const target = c === me ? this.pos : { x: c.tx ?? c.x, y: c.ty ?? c.y }, k = c === me ? 0.6 : ease;
      c.x += (target.x - c.x) * k; c.y += (target.y - c.y) * k;
      if (Math.hypot(target.x - c.x, target.y - c.y) > 200) c.setPosition(target.x, target.y);
      c.setVisible(players.get(id)?.map === self.map); c.setDepth(depthAt(c.y)); // Y-sorting
      c.label.setPosition(c.x, c.y - 42 - c.lift).setVisible(c.visible);
      if (c.movedAt && now - c.movedAt > 150) c.animate(); // không còn patch vị trí: về khung đứng yên
      this.animatePlayer(c, players.get(id) ?? self, c === me, now);
    });
    if (now > this.nextTagLayout) { this.nextTagLayout = now + 120; this.layoutTags(); }
    this.monsterViews.forEach(v => {
      if (!v.tag.visible || v.shift === v.wantShift) return;
      v.shift += (v.wantShift - v.shift) * (1 - Math.pow(0.82, dt * 60));
      if (Math.abs(v.wantShift - v.shift) < 0.5) v.shift = v.wantShift;
      this.placeTag(v);
    });
    this.life.update(this.clock.now(), now, dt, this.hud.talking ? this.dialogueNpcId : ''); this.sky.update(now, dt);
    this.fadeCovers(me);
    this.followShadows(me);
    if (this.dragonImg?.active) { this.dragonImg.setPosition(me.x, me.y - 24); this.dragonImg.rotation += 0.36 * dt; }
    if (movingInput) { this.lastMoveAt = now; if (this.meditating) this.stopMeditate(false); }
    else if (!this.meditating && self.hp > 0 && !this.autoFarm
      && now - this.lastMoveAt > 12000 && now >= this.castUntil && now >= this.rageUntil)
      this.startMeditate(); // đứng yên 12 giây: tự thiền định
    if (this.meditating && now > this.nextBreath) { this.nextBreath = now + 700; this.animator.motes(me.x, me.y, 3, { spread: 70, to: () => me }); }
    if (this.meditating && this.outfit.kind === 'daoanh') {
      const frame = Math.floor(this.time.now / 420) % 4;
      if (frame !== this.lastMeditateFrame) {
        this.lastMeditateFrame = frame;
        const body = this.myBody();
        if (body) this.applyTexture(body, `cast-${DAO_ANH_FORMS[this.outfit.daoIdx].cast}-meditate-${frame}`, FIGURE_SCALE);
      }
    }
  }
}
// The art is 2-4x larger than it is drawn: nearest-neighbour scaling turns it into noise, mipmaps do not.
// Canvas text does not redraw when a font arrives late, so both weights load before the first text is drawn.
void Promise.allSettled(['500', '700'].map(w => document.fonts.load(`${w} 17px "Alegreya Sans"`, 'aạđ'))).then(() => new Phaser.Game({ type: Phaser.AUTO, width: viewWidth(), height: 800, scene: WorldScene, render: { roundPixels: true, antialias: true, mipmapFilter: 'LINEAR_MIPMAP_LINEAR' }, scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH } }));
