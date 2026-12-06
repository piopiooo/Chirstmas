import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRightLeft,
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Home,
  ListChecks,
  Lock,
  Music,
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Share2,
  Snowflake,
  Sparkles,
} from 'lucide-react';
import { MusicBoxSynth } from './audio/musicBox';
import { OrnamentIcon } from './components/OrnamentIcon';
import { TreeCanvas } from './components/TreeCanvas';
import type { BranchPoint, CameraFocusRequest } from './components/TreeCanvas';
import {
  HangWishModal,
  ReadWishModal,
  ShareModal,
  VillageMapModal,
  VillageWishModal,
  WishesListModal,
} from './components/WishModals';
import { AUTO_ROTATE_MODES, CAROLS, LIGHT_MODES, ORNAMENT_CATALOG, SCENE_THEMES } from './types/tree';
import type {
  AutoRotateDirection,
  AutoRotateMode,
  CameraPreset,
  CarolId,
  LightMode,
  SceneThemeId,
  SceneThemeMeta,
  SharedTreePublic,
  VillageHouseInfo,
  WishOrnament,
} from './types/tree';
import { addWish, deleteWish, publishTree, subscribeTree, updateTree } from './treeApi';

const LOCAL_TREE_KEY = 'cay-thong-v4-local';
const LEGACY_KEY = 'cay-thong-v3';
const LOCAL_VISITED_KEY = 'cay-thong-visited-houses';

function loadVisitedHouses(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_VISITED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function loadLocalWishes(): { title: string; lightMode: LightMode; wishes: WishOrnament[] } {
  try {
    const raw = localStorage.getItem(LOCAL_TREE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { title?: string; lightMode?: LightMode; wishes?: WishOrnament[] };
      return {
        title: parsed.title || 'Cây thông của tôi',
        lightMode: parsed.lightMode || 'warm',
        wishes: Array.isArray(parsed.wishes) ? parsed.wishes : [],
      };
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const arr = JSON.parse(legacy) as Array<Partial<WishOrnament>>;
      if (Array.isArray(arr)) {
        return {
          title: 'Cây thông của tôi',
          lightMode: 'warm',
          wishes: arr
            .filter((x) => typeof x.x === 'number' && typeof x.y === 'number' && typeof x.z === 'number')
            .map((x, idx) => ({
              id: x.id || `local-${idx}-${Date.now()}`,
              x: Number(x.x),
              y: Number(x.y),
              z: Number(x.z),
              k: typeof x.k === 'number' ? x.k : 0,
              name: x.name || 'Ẩn danh',
              msg: x.msg || 'Giáng sinh an lành! 🎄',
              t: typeof x.t === 'number' ? x.t : Date.now(),
              canDelete: true,
            })),
        };
      }
    }
  } catch {
    // Fallback to clean empty state
  }
  return { title: 'Cây thông của tôi', lightMode: 'warm', wishes: [] };
}

function isChristmasDayOrLater(): boolean {
  const now = new Date();
  return now.getMonth() === 11 && now.getDate() >= 25;
}

function getDaysUntilChristmas(): number {
  const now = new Date();
  const target = new Date(now.getFullYear(), 11, 25);
  if (now.getMonth() === 11 && now.getDate() > 25) {
    target.setFullYear(now.getFullYear() + 1);
  }
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86_400_000));
}

const BULB_COLORS = ['#ff5252', '#ffd740', '#40c4ff', '#69f0ae', '#ff80ab'];

export default function App() {
  const initialTreeId = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tree')?.trim() || null;
  }, []);

  const [sharedTreeId, setSharedTreeId] = useState<string | null>(initialTreeId);
  const [treeTitle, setTreeTitle] = useState<string>('Cây thông của tôi');
  const [wishes, setWishes] = useState<WishOrnament[]>([]);
  const [lightMode, setLightMode] = useState<LightMode>('warm');
  const [sceneTheme, setSceneTheme] = useState<SceneThemeId>('village');
  const [transitionCard, setTransitionCard] = useState<SceneThemeMeta | null>(null);
  const [autoTransition, setAutoTransition] = useState<boolean>(false);
  const [isOwner, setIsOwner] = useState<boolean>(true);
  const [loadingTree, setLoadingTree] = useState<boolean>(Boolean(initialTreeId));

  const [selectedKind, setSelectedKind] = useState<number>(0);
  const [snowEnabled, setSnowEnabled] = useState<boolean>(true);
  const [rotateMode, setRotateMode] = useState<AutoRotateMode>('off');
  const [rotateDirection, setRotateDirection] = useState<AutoRotateDirection>('cw');
  const [rotateMenuOpen, setRotateMenuOpen] = useState<boolean>(false);
  const [musicOn, setMusicOn] = useState<boolean>(false);
  const [carolId, setCarolId] = useState<CarolId>('christmasLot');
  const [musicMenuOpen, setMusicMenuOpen] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);

  const [pendingPoint, setPendingPoint] = useState<BranchPoint | null>(null);
  const [submittingWish, setSubmittingWish] = useState<boolean>(false);
  const [activeWish, setActiveWish] = useState<WishOrnament | null>(null);
  const [listOpen, setListOpen] = useState<boolean>(false);
  const [shareOpen, setShareOpen] = useState<boolean>(false);
  const [villageMapOpen, setVillageMapOpen] = useState<boolean>(false);
  const [publishingTree, setPublishingTree] = useState<boolean>(false);
  const [cameraFocus, setCameraFocus] = useState<CameraFocusRequest | null>(null);
  const [activePreset, setActivePreset] = useState<CameraPreset>('overview');
  const [toast, setToast] = useState<string | null>(null);
  const [allHouses, setAllHouses] = useState<VillageHouseInfo[]>([]);
  const [activeHouse, setActiveHouse] = useState<VillageHouseInfo | null>(null);
  const [nearbyHouse, setNearbyHouse] = useState<VillageHouseInfo | null>(null);
  const [visitedHouseIds, setVisitedHouseIds] = useState<string[]>(() => loadVisitedHouses());

  const synthRef = useRef<MusicBoxSynth | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const transitionTimerRef = useRef<number | null>(null);
  const rotateControlRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const triggerSceneSwitch = useCallback(
    (nextMeta: SceneThemeMeta) => {
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
      setTransitionCard(nextMeta);
      setNearbyHouse(null);
      setActiveHouse(null);
      // Swap the 3D world right as the transition card peaks in opacity
      window.setTimeout(() => {
        setSceneTheme(nextMeta.id);
        if (nextMeta.id === 'fireworks') {
          setLightMode('blink');
        }
      }, 220);
      transitionTimerRef.current = window.setTimeout(() => {
        setTransitionCard(null);
        if (nextMeta.id === 'fireworks') {
          showToast('Công Viên Lễ Hội · WASD / chạm đất để đi dạo, chạm nhà nhận lời chúc tiếng Anh');
        } else if (nextMeta.id === 'village') {
          showToast('Ngôi Làng Noel · WASD / chạm đất để đi dạo, chạm nhà nhận lời chúc tiếng Anh');
        }
      }, 1150);
    },
    [showToast],
  );

  const cycleSceneTheme = useCallback(() => {
    const idx = SCENE_THEMES.findIndex((s) => s.id === sceneTheme);
    const next = SCENE_THEMES[(idx + 1) % SCENE_THEMES.length];
    triggerSceneSwitch(next);
  }, [sceneTheme, triggerSceneSwitch]);

  // Chỉ chủ cây mới đọc được nội dung lời chúc
  const canReadWishes = isOwner;

  const applySharedTree = useCallback((tree: SharedTreePublic) => {
    setTreeTitle(tree.title);
    setLightMode(tree.lightMode);
    setIsOwner(tree.isOwner);
    setWishes(tree.wishes);
  }, []);

  useEffect(() => {
    if (!sharedTreeId) {
      const local = loadLocalWishes();
      setTreeTitle(local.title);
      setLightMode(local.lightMode);
      setWishes(local.wishes);
      setIsOwner(true);
      setLoadingTree(false);
      return;
    }

    // Nghe Firestore theo thời gian thực: có thiệp mới là cây tự cập nhật
    const unsubscribe = subscribeTree(
      sharedTreeId,
      (tree) => {
        applySharedTree(tree);
        setLoadingTree(false);
      },
      () => {
        setLoadingTree(false);
        setSharedTreeId(null);
        const url = new URL(window.location.href);
        url.searchParams.delete('tree');
        window.history.replaceState({}, '', url.toString());
        const local = loadLocalWishes();
        setTreeTitle(local.title);
        setLightMode(local.lightMode);
        setWishes(local.wishes);
        setIsOwner(true);
        showToast('Liên kết cây thông không tồn tại, đã chuyển về cây của bạn.');
      },
    );

    return unsubscribe;
  }, [sharedTreeId, applySharedTree, showToast]);

  useEffect(() => {
    if (sharedTreeId) return;
    try {
      localStorage.setItem(
        LOCAL_TREE_KEY,
        JSON.stringify({ title: treeTitle, lightMode, wishes }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [sharedTreeId, treeTitle, lightMode, wishes]);

  // Auto-transition timer when enabled
  useEffect(() => {
    if (!autoTransition) return;
    const id = window.setInterval(() => {
      cycleSceneTheme();
    }, 9000);
    return () => window.clearInterval(id);
  }, [autoTransition, cycleSceneTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_VISITED_KEY, JSON.stringify(visitedHouseIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [visitedHouseIds]);

  useEffect(() => {
    if (!initialTreeId) {
      showToast('Chạm vào tuyết hoặc bấm WASD để dạo quanh làng · Chạm ngôi nhà nhận lời chúc tiếng Anh');
    }
  }, [initialTreeId, showToast]);

  const handleOpenHouse = useCallback((house: VillageHouseInfo) => {
    setVisitedHouseIds((prev) => (prev.includes(house.id) ? prev : [...prev, house.id]));
    if (!synthRef.current) synthRef.current = new MusicBoxSynth();
    synthRef.current.playSparkleChime();
    setActiveHouse(house);
  }, []);

  const isAnyModalOpen = Boolean(
    pendingPoint || activeWish || activeHouse || villageMapOpen || listOpen || shareOpen,
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if ((e.key === 'e' || e.key === 'E') && !isAnyModalOpen && nearbyHouse) {
        e.preventDefault();
        handleOpenHouse(nearbyHouse);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnyModalOpen, nearbyHouse, handleOpenHouse]);

  useEffect(() => {
    if (!rotateMenuOpen && !musicMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rotateControlRef.current && !rotateControlRef.current.contains(e.target as Node)) {
        setRotateMenuOpen(false);
        setMusicMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [rotateMenuOpen, musicMenuOpen]);

  useEffect(() => {
    if (isAnyModalOpen || dockCollapsed) {
      setRotateMenuOpen(false);
      setMusicMenuOpen(false);
    }
  }, [isAnyModalOpen, dockCollapsed]);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (transitionTimerRef.current !== null) window.clearTimeout(transitionTimerRef.current);
    };
  }, []);

  const getSynth = (): MusicBoxSynth => {
    if (!synthRef.current) synthRef.current = new MusicBoxSynth();
    return synthRef.current;
  };

  const toggleMusic = () => {
    const synth = getSynth();
    if (musicOn) {
      synth.stop();
      setMusicOn(false);
    } else {
      const started = synth.start(carolId);
      if (started) setMusicOn(true);
      else showToast('Trình duyệt không hỗ trợ phát âm thanh Web Audio.');
    }
  };

  const selectCarol = (id: CarolId) => {
    setCarolId(id);
    const synth = getSynth();
    if (musicOn) synth.setCarol(id);
    else if (synth.start(id)) setMusicOn(true);
    const label = CAROLS.find((c) => c.id === id)?.label || id;
    showToast(`Đang phát: ${label}`);
  };

  const cycleCarol = () => {
    const idx = CAROLS.findIndex((c) => c.id === carolId);
    const next = CAROLS[(idx + 1) % CAROLS.length];
    selectCarol(next.id);
  };

  const cycleLightMode = async () => {
    const idx = LIGHT_MODES.findIndex((m) => m.id === lightMode);
    const next = LIGHT_MODES[(idx + 1) % LIGHT_MODES.length];
    setLightMode(next.id);
    showToast(`Ánh đèn: ${next.label}`);
    if (sharedTreeId && isOwner) {
      try {
        await updateTree(sharedTreeId, { lightMode: next.id });
      } catch {
        // Ignore network error
      }
    }
  };

  const cycleCameraPreset = () => {
    const order: CameraPreset[] = ['overview', 'topper', 'gifts', 'park'];
    const labels: Record<CameraPreset, string> = {
      overview: 'Toàn cảnh',
      topper: 'Ngọn sao',
      gifts: 'Hộp quà & Nhân vật',
      park: sceneTheme === 'village' ? 'Toàn cảnh Ngôi làng' : 'Khuôn viên & Pháo hoa',
    };
    const next = order[(order.indexOf(activePreset) + 1) % order.length];
    setActivePreset(next);
    setCameraFocus({ preset: next, nonce: Date.now() });
    showToast(`Góc nhìn: ${labels[next]}`);
  };

  const handleHangWish = async (name: string, msg: string) => {
    if (!pendingPoint) return;
    setSubmittingWish(true);

    if (sharedTreeId) {
      try {
        await addWish(sharedTreeId, {
          x: pendingPoint.x,
          y: pendingPoint.y,
          z: pendingPoint.z,
          k: selectedKind,
          name,
          msg,
        });
        setPendingPoint(null);
        getSynth().playSparkleChime();
        showToast('Đã treo lời chúc lên cây thông!');
      } catch {
        showToast('Không gửi được lời chúc lên máy chủ, vui lòng thử lại.');
      } finally {
        setSubmittingWish(false);
      }
      return;
    }

    const newWish: WishOrnament = {
      id: `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
      x: pendingPoint.x,
      y: pendingPoint.y,
      z: pendingPoint.z,
      k: selectedKind,
      name,
      msg,
      t: Date.now(),
      canDelete: true,
    };
    setWishes((prev) => [...prev, newWish]);
    setPendingPoint(null);
    setSubmittingWish(false);
    getSynth().playSparkleChime();
    showToast('Đã treo lời chúc lên cây thông!');
  };

  const handleDeleteWish = async (wish: WishOrnament) => {
    if (sharedTreeId) {
      try {
        await deleteWish(sharedTreeId, wish.id);
        setActiveWish(null);
        showToast('Đã gỡ đồ trang trí khỏi cây.');
      } catch {
        showToast('Không thể gỡ đồ trang trí này.');
      }
      return;
    }

    setWishes((prev) => prev.filter((item) => item.id !== wish.id));
    setActiveWish(null);
    showToast('Đã gỡ đồ trang trí khỏi cây.');
  };

  const handlePublishTree = async (title: string) => {
    setPublishingTree(true);
    try {
      const published = await publishTree(title, lightMode, wishes);

      const url = new URL(window.location.href);
      url.searchParams.set('tree', published.id);
      window.history.replaceState({}, '', url.toString());

      setTreeTitle(published.title);
      setSharedTreeId(published.id);
      showToast('Đã tạo liên kết chia sẻ cho bạn bè!');
    } catch {
      showToast('Không tạo được liên kết chia sẻ lúc này.');
    } finally {
      setPublishingTree(false);
    }
  };

  const handleUpdateSharedTitle = async (nextTitle: string) => {
    setTreeTitle(nextTitle);
    if (!sharedTreeId || !isOwner) return;
    try {
      await updateTree(sharedTreeId, { title: nextTitle });
      showToast('Đã cập nhật tên cây thông.');
    } catch {
      showToast('Không lưu được tên mới.');
    }
  };

  const handleCreateNewLocalTree = () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('tree');
    window.history.replaceState({}, '', url.toString());
    setSharedTreeId(null);
    const local = loadLocalWishes();
    setTreeTitle(local.title);
    setLightMode(local.lightMode);
    setWishes(local.wishes);
    setIsOwner(true);
    showToast('Đã mở cây thông cá nhân của bạn.');
  };

  const focusWishInScene = (wish: WishOrnament) => {
    setListOpen(false);
    setCameraFocus({
      point: { x: wish.x, y: wish.y, z: wish.z },
      nonce: Date.now(),
    });
    setActiveWish(wish);
  };

  const sceneHouses = useMemo(
    () => allHouses.filter((h) => h.sceneTheme === sceneTheme),
    [allHouses, sceneTheme],
  );

  const visitedCountInScene = useMemo(
    () => sceneHouses.filter((h) => visitedHouseIds.includes(h.id)).length,
    [sceneHouses, visitedHouseIds],
  );

  const handleVisitNextHouse = useCallback(() => {
    if (sceneHouses.length === 0) return;
    const unvisited = sceneHouses.find(
      (h) => !visitedHouseIds.includes(h.id) && h.id !== activeHouse?.id,
    );
    const currentIdx = activeHouse ? sceneHouses.findIndex((h) => h.id === activeHouse.id) : -1;
    const nextHouse = unvisited || sceneHouses[(currentIdx + 1) % sceneHouses.length];
    if (!nextHouse) return;
    setCameraFocus({ house: nextHouse, nonce: Date.now() });
    handleOpenHouse(nextHouse);
  }, [sceneHouses, visitedHouseIds, activeHouse, handleOpenHouse]);

  const handleSelectHouseFromMap = useCallback(
    (house: VillageHouseInfo) => {
      setCameraFocus({ house, nonce: Date.now() });
      handleOpenHouse(house);
    },
    [handleOpenHouse],
  );

  const daysLeft = getDaysUntilChristmas();
  const countdownText = isChristmasDayOrLater()
    ? 'Giáng sinh an lành'
    : `Còn ${daysLeft} ngày đến Giáng sinh`;

  const shareUrl = useMemo(() => {
    const url = new URL(window.location.href);
    if (sharedTreeId) url.searchParams.set('tree', sharedTreeId);
    return url.toString();
  }, [sharedTreeId]);

  const currentLightLabel = LIGHT_MODES.find((m) => m.id === lightMode)?.label || 'Vàng ấm';
  const currentSceneMeta = SCENE_THEMES.find((s) => s.id === sceneTheme) || SCENE_THEMES[0];
  const currentRotateMeta = AUTO_ROTATE_MODES.find((m) => m.id === rotateMode) || AUTO_ROTATE_MODES[0];
  const autoRotate = rotateMode !== 'off';
  const autoRotateSpeed = currentRotateMeta.speed * (rotateDirection === 'ccw' ? -1 : 1);

  return (
    <div
      className="relative w-full h-screen overflow-hidden text-[#fbf3e0] select-none transition-colors duration-500"
      style={{ backgroundColor: currentSceneMeta.bgHex }}
    >
      {/* Subtle Top Festoon String Lights */}
      <div
        className="pointer-events-none fixed top-0 left-0 right-0 z-30 flex justify-between px-4 h-6"
        aria-hidden="true"
      >
        <div className="absolute left-0 right-0 top-1 h-px bg-[#0f1c33]/60" />
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="bulb-twinkle w-2 h-3 mt-1 rounded-b-full rounded-t-[40%]"
            style={{
              backgroundColor: BULB_COLORS[i % BULB_COLORS.length],
              boxShadow: `0 0 8px 2px ${BULB_COLORS[i % BULB_COLORS.length]}`,
              animationDelay: `${(i % 5) * 0.28}s`,
            }}
          />
        ))}
      </div>

      {/* Full-Viewport 3D Scene */}
      <TreeCanvas
        wishes={wishes}
        lightMode={lightMode}
        sceneTheme={sceneTheme}
        snowEnabled={snowEnabled}
        autoRotate={autoRotate}
        autoRotateSpeed={autoRotateSpeed}
        selectedKind={selectedKind}
        isModalOpen={isAnyModalOpen}
        cameraFocus={cameraFocus}
        visitedHouseIds={visitedHouseIds}
        onPickBranchPoint={(pt) => setPendingPoint(pt)}
        onSelectWish={(wish) => {
          getSynth().playSparkleChime();
          setActiveWish(wish);
        }}
        onSelectHouse={handleOpenHouse}
        onNearbyHouseChange={setNearbyHouse}
        onSyncHouses={setAllHouses}
      />

      {/* Smooth Animated Scene Transition Curtain ("Chuyển cảnh") */}
      <AnimatePresence>
        {transitionCard && (
          <motion.div
            key={transitionCard.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setTransitionCard(null)}
            className="fixed inset-0 z-40 flex items-center justify-center p-6 cursor-pointer"
            style={{ backgroundColor: transitionCard.bgHex }}
          >
            <div className="w-full max-w-2xl text-center space-y-4">
              {transitionCard.cardImage ? (
                <div className="rounded-2xl overflow-hidden border border-white/25 shadow-2xl bg-[#5c0b14]">
                  <img
                    src={transitionCard.cardImage}
                    alt={transitionCard.headline}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto max-h-[58vh] object-cover block"
                  />
                </div>
              ) : (
                <div className="py-10 px-6 rounded-2xl border border-white/20 bg-[#1a2b4c]/90 shadow-2xl">
                  <p className="font-display text-3xl sm:text-4xl font-bold text-[#ffe27a]">
                    {transitionCard.headline}
                  </p>
                  <p className="text-sm text-[#e2ecf7] mt-2">{transitionCard.subline}</p>
                </div>
              )}

              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#ffe27a] drop-shadow">
                  {transitionCard.label} · {transitionCard.headline}
                </p>
                <p className="text-xs sm:text-sm text-[#fff1db] mt-1">{transitionCard.subline}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Minimal Floating Top Header */}
      <header className="pointer-events-none fixed top-5 left-0 right-0 z-20 px-4 sm:px-6 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#ffe27a] tracking-tight drop-shadow-md truncate">
            {treeTitle}
          </h1>
          <p className="text-xs text-[#fff4e6] mt-0.5 tabular-nums drop-shadow">
            <span>{loadingTree ? 'Đang tải...' : `${wishes.length} điều ước`}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{currentSceneMeta.label}</span>
            {sceneHouses.length > 0 && (
              <>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{visitedCountInScene}/{sceneHouses.length} nhà đã ghé</span>
              </>
            )}
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{countdownText}</span>
          </p>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
          {sceneHouses.length > 0 && (
            <button
              type="button"
              onClick={() => setVillageMapOpen(true)}
              title="Xem danh sách các ngôi nhà Giáng sinh và nhận lời chúc tiếng Anh"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#14233e]/88 border border-[#ffe27a]/40 text-[#ffe27a] hover:bg-[#1c3054] transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Nhà Noel · {visitedCountInScene}/{sceneHouses.length}</span>
            </button>
          )}

          <span
            title={canReadWishes ? 'Bạn là chủ cây nên đọc được mọi lời chúc' : 'Chỉ chủ cây đọc được lời chúc'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#14233e]/88 border border-white/15 text-[#fbf3e0] whitespace-nowrap shrink-0"
          >
            {canReadWishes ? <Eye className="w-3.5 h-3.5 text-[#ffe27a]" /> : <Lock className="w-3.5 h-3.5 text-[#ffb4b4]" />}
            <span className="hidden sm:inline">{canReadWishes ? 'Chỉ mình bạn đọc' : 'Lời chúc riêng tư'}</span>
          </span>

          <button
            type="button"
            onClick={() => setListOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#14233e]/88 border border-white/15 text-[#fbf3e0] hover:bg-[#1c3054] transition-colors whitespace-nowrap shrink-0 tabular-nums"
          >
            <ListChecks className="w-3.5 h-3.5 text-[#ffe27a]" />
            <span>Lời chúc · {wishes.length}</span>
          </button>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#d62839] hover:bg-[#b81d2c] text-white transition-colors whitespace-nowrap shrink-0 shadow-md"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Chia sẻ</span>
          </button>
        </div>
      </header>

      {/* Non-blocking Toast */}
      {toast && (
        <div
          role="status"
          className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1.5 rounded-xl bg-[#fffaf0] border border-[#ebd9be] text-xs font-semibold text-[#17332b] shadow-xl whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Doorstep English Greeting Prompt when walking near a Christmas cottage */}
      {nearbyHouse && !isAnyModalOpen && !rotateMenuOpen && !musicMenuOpen && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-20 transition-all duration-200 ${
            dockCollapsed ? 'bottom-11' : 'bottom-20'
          }`}
        >
          <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-[#13203b]/95 border border-[#ffe27a]/45 shadow-2xl">
            <Home className="w-4 h-4 text-[#ffe27a] shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#fff4e6] truncate max-w-[44vw]">
                {nearbyHouse.name}
              </p>
              <p className="text-[11px] text-[#cbd5e1] truncate">{nearbyHouse.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenHouse(nearbyHouse)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#d62839] hover:bg-[#b81d2c] text-white transition-colors whitespace-nowrap shrink-0"
            >
              Nhận lời chúc (E)
            </button>
          </div>
        </div>
      )}

      {/* Ultra-Slim Single-Row Collapsible Control Bar */}
      <div
        ref={rotateControlRef}
        className={`fixed bottom-3 left-1/2 -translate-x-1/2 z-20 max-w-[96vw] transition-transform duration-300 ease-out ${
          dockCollapsed ? 'translate-y-[calc(100%-24px)]' : 'translate-y-0'
        }`}
      >
        {rotateMenuOpen && !dockCollapsed && !isAnyModalOpen && (
          <div
            role="dialog"
            aria-label="Lựa chọn tự xoay 3D"
            className="mb-2 ml-auto w-72 rounded-2xl bg-[#13203b] border border-[#ffe27a]/40 p-3 shadow-2xl space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#ffe27a]">Tự xoay 3D</span>
              <span className="text-[11px] text-[#cbd5e1]">
                {autoRotate
                  ? `${currentRotateMeta.label} · ${rotateDirection === 'cw' ? 'Xoay phải' : 'Xoay trái'}`
                  : 'Đang tắt'}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {AUTO_ROTATE_MODES.map((mode) => {
                const isActive = rotateMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setRotateMode(mode.id);
                      showToast(
                        mode.id === 'off'
                          ? 'Đã tắt tự xoay 3D'
                          : `Tự xoay 3D: ${mode.label} (${rotateDirection === 'cw' ? 'Xoay phải' : 'Xoay trái'})`,
                      );
                    }}
                    className={`py-1.5 px-2 rounded-xl text-xs font-medium border transition-colors ${
                      isActive
                        ? 'bg-[#ffe27a]/20 border-[#ffe27a]/70 text-[#ffe27a]'
                        : 'bg-white/8 border-transparent text-[#cbd5e1] hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-0.5 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setRotateDirection('ccw');
                  if (rotateMode === 'off') setRotateMode('slow');
                  showToast('Tự xoay 3D: Xoay trái');
                }}
                className={`py-1.5 px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-medium border transition-colors ${
                  rotateDirection === 'ccw'
                    ? 'bg-white/15 border-white/30 text-white'
                    : 'bg-white/6 border-transparent text-[#cbd5e1] hover:bg-white/12 hover:text-white'
                }`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Xoay trái</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRotateDirection('cw');
                  if (rotateMode === 'off') setRotateMode('slow');
                  showToast('Tự xoay 3D: Xoay phải');
                }}
                className={`py-1.5 px-2.5 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-medium border transition-colors ${
                  rotateDirection === 'cw'
                    ? 'bg-white/15 border-white/30 text-white'
                    : 'bg-white/6 border-transparent text-[#cbd5e1] hover:bg-white/12 hover:text-white'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Xoay phải</span>
              </button>
            </div>
          </div>
        )}
        {musicMenuOpen && !dockCollapsed && !isAnyModalOpen && (
          <div
            role="dialog"
            aria-label="Chọn bài nhạc Giáng sinh"
            className="mb-2 ml-auto w-80 rounded-2xl bg-[#13203b] border border-[#ffe27a]/40 p-3 shadow-2xl space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#ffe27a]">Nhạc Giáng sinh</span>
              <span className="text-[11px] text-[#cbd5e1]">{musicOn ? 'Đang phát' : 'Đang tắt'}</span>
            </div>
            <div className="grid grid-cols-1 gap-1.5">
              {CAROLS.map((carol) => {
                const isSelected = carolId === carol.id;
                return (
                  <button
                    key={carol.id}
                    type="button"
                    onClick={() => {
                      selectCarol(carol.id);
                      setMusicMenuOpen(false);
                    }}
                    className={`w-full py-1.5 px-2.5 rounded-xl flex items-center justify-between gap-2 text-left text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-[#ffe27a]/20 border-[#ffe27a]/70 text-[#ffe27a]'
                        : 'bg-white/8 border-transparent text-[#cbd5e1] hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{carol.label}</span>
                    {isSelected && musicOn && <span className="text-[10px] shrink-0">Đang phát</span>}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((prev) => !prev)}
            className="inline-flex items-center gap-1 px-3 py-0.5 rounded-t-lg bg-[#13203b]/92 border border-b-0 border-white/15 text-[10px] font-medium text-[#cbd5e1] hover:text-white transition-colors whitespace-nowrap"
          >
            {dockCollapsed ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {dockCollapsed ? 'Mở thanh chọn' : 'Thu gọn'}
          </button>
        </div>

        <div className="rounded-2xl bg-[#13203b]/92 border border-white/15 px-2.5 py-1.5 shadow-2xl flex items-center gap-2 overflow-x-auto">
          {/* 8 Compact Cute Ornament Buttons */}
          <div className="flex items-center gap-1 shrink-0">
            {ORNAMENT_CATALOG.map((item) => {
              const isSelected = selectedKind === item.index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedKind(item.index)}
                  title={item.label}
                  aria-label={item.label}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors border shrink-0 ${
                    isSelected
                      ? 'bg-[#fff3d1] border-[#f4c430] shadow-sm'
                      : 'bg-white/8 border-transparent hover:bg-white/15'
                  }`}
                >
                  <OrnamentIcon kind={item.index} className="w-6 h-6" />
                </button>
              );
            })}
          </div>

          <div className="w-px h-6 bg-white/15 shrink-0" />

          {/* Scene Transition ("Chuyển cảnh") + Auto-Transition */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={cycleSceneTheme}
              title={`Chuyển cảnh hiện tại: ${currentSceneMeta.label}`}
              className="h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs font-semibold bg-[#d62839] hover:bg-[#b81d2c] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>{currentSceneMeta.label}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAutoTransition((prev) => {
                  const next = !prev;
                  showToast(next ? 'Đã bật tự động chuyển cảnh' : 'Đã tắt tự động chuyển cảnh');
                  return next;
                });
              }}
              title={autoTransition ? 'Tắt tự động chuyển cảnh' : 'Bật tự động chuyển cảnh'}
              aria-label="Bật tắt tự động chuyển cảnh"
              className={`h-9 w-9 rounded-xl inline-flex items-center justify-center border transition-colors shrink-0 ${
                autoTransition
                  ? 'bg-[#ffe27a]/20 border-[#ffe27a]/60 text-[#ffe27a]'
                  : 'bg-white/8 border-transparent text-[#cbd5e1] hover:bg-white/15 hover:text-white'
              }`}
            >
              {autoTransition ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="w-px h-6 bg-white/15 shrink-0" />

          {/* Compact Icon Quick Controls */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void cycleLightMode()}
              title={`Chế độ đèn: ${currentLightLabel} (nhấn để đổi)`}
              className="h-9 px-2.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium bg-white/8 hover:bg-white/15 text-[#fbf3e0] transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#ffe27a]" />
              <span className="hidden xl:inline">{currentLightLabel}</span>
            </button>

            <button
              type="button"
              onClick={cycleCameraPreset}
              title="Đổi góc nhìn camera"
              aria-label="Đổi góc nhìn camera"
              className="h-9 w-9 rounded-xl inline-flex items-center justify-center bg-white/8 hover:bg-white/15 text-[#93c5fd] transition-colors shrink-0"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleMusic}
              onDoubleClick={cycleCarol}
              title={musicOn ? 'Tắt nhạc (nhấp đúp để đổi bài)' : 'Bật nhạc Giáng sinh'}
              aria-label={musicOn ? 'Tắt nhạc' : 'Bật nhạc'}
              className={`h-9 px-2.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                musicOn
                  ? 'bg-[#ffe27a]/20 border-[#ffe27a]/60 text-[#ffe27a]'
                  : 'bg-white/8 border-transparent text-[#cbd5e1] hover:bg-white/15 hover:text-white'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{musicOn ? 'Nhạc bật' : 'Nhạc'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setRotateMenuOpen(false);
                setMusicMenuOpen((prev) => !prev);
              }}
              title="Chọn bài nhạc Giáng sinh"
              aria-expanded={musicMenuOpen}
              aria-label="Chọn bài nhạc Giáng sinh"
              className={`h-9 px-2.5 rounded-xl inline-flex items-center gap-1 text-[11px] font-medium border transition-colors whitespace-nowrap shrink-0 ${
                musicMenuOpen
                  ? 'bg-[#ffe27a]/20 border-[#ffe27a]/60 text-[#ffe27a]'
                  : 'bg-white/8 border-transparent text-[#ffe27a] hover:bg-white/15'
              }`}
            >
              <span>{CAROLS.find((c) => c.id === carolId)?.shortLabel}</span>
              <ChevronUp className={`w-3 h-3 transition-transform ${musicMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setSnowEnabled((prev) => !prev)}
              title={snowEnabled ? 'Tắt tuyết rơi' : 'Bật tuyết rơi'}
              aria-label="Bật tắt tuyết rơi"
              className={`h-9 w-9 rounded-xl inline-flex items-center justify-center border transition-colors shrink-0 ${
                snowEnabled
                  ? 'bg-white/15 border-white/25 text-white'
                  : 'bg-white/8 border-transparent text-[#94a3b8] hover:bg-white/15 hover:text-white'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMusicMenuOpen(false);
                setRotateMenuOpen((prev) => !prev);
              }}
              title="Lựa chọn chế độ tự xoay 3D"
              aria-expanded={rotateMenuOpen}
              aria-label="Lựa chọn tự xoay 3D"
              className={`h-9 px-2.5 rounded-xl inline-flex items-center gap-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                autoRotate
                  ? 'bg-[#ffe27a]/20 border-[#ffe27a]/60 text-[#ffe27a]'
                  : 'bg-white/8 border-transparent text-[#cbd5e1] hover:bg-white/15 hover:text-white'
              }`}
            >
              {rotateDirection === 'ccw' ? (
                <RotateCcw className="w-3.5 h-3.5" />
              ) : (
                <RotateCw className="w-3.5 h-3.5" />
              )}
              <span>Tự xoay 3D{autoRotate ? ` · ${currentRotateMeta.label}` : ''}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <HangWishModal
        isOpen={Boolean(pendingPoint)}
        selectedKind={selectedKind}
        submitting={submittingWish}
        onSelectKind={setSelectedKind}
        onClose={() => setPendingPoint(null)}
        onSubmit={(name, msg) => void handleHangWish(name, msg)}
      />

      <ReadWishModal
        wish={activeWish}
        canRead={canReadWishes}
        canDelete={Boolean(activeWish && (isOwner || activeWish.canDelete || !sharedTreeId))}
        onClose={() => setActiveWish(null)}
        onUnlockPreview={() => {}}
        onDelete={(w) => void handleDeleteWish(w)}
      />

      <WishesListModal
        isOpen={listOpen}
        wishes={wishes}
        canRead={canReadWishes}
        onClose={() => setListOpen(false)}
        onFocusWish={focusWishInScene}
      />

      <ShareModal
        isOpen={shareOpen}
        treeTitle={treeTitle}
        isShared={Boolean(sharedTreeId)}
        isOwner={isOwner}
        shareUrl={shareUrl}
        publishing={publishingTree}
        onClose={() => setShareOpen(false)}
        onUpdateTitle={(t) => void handleUpdateSharedTitle(t)}
        onPublishOrShare={handlePublishTree}
        onCreateNewLocalTree={handleCreateNewLocalTree}
      />

      <VillageWishModal
        house={activeHouse}
        visitedCount={visitedCountInScene}
        totalHouses={sceneHouses.length}
        onClose={() => setActiveHouse(null)}
        onVisitNext={handleVisitNextHouse}
      />

      <VillageMapModal
        isOpen={villageMapOpen}
        sceneLabel={currentSceneMeta.label}
        houses={sceneHouses}
        visitedHouseIds={visitedHouseIds}
        onClose={() => setVillageMapOpen(false)}
        onSelectHouse={handleSelectHouseFromMap}
      />
    </div>
  );
}
