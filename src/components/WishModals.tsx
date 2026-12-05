import { useEffect, useState } from 'react';
import { Check, Copy, Crosshair, Eye, Home, Lock, MapPin, Send, Share2, Trash2, X } from 'lucide-react';
import type { VillageHouseInfo, WishOrnament } from '../types/tree';
import { ORNAMENT_CATALOG } from '../types/tree';
import { OrnamentIcon } from './OrnamentIcon';

const QUICK_WISHES = [
  'Giáng sinh an lành & thật nhiều niềm vui!',
  'Chúc bạn một mùa Noel ấm áp bên người thương.',
  'Mong mọi điều ước của bạn đều thành hiện thực!',
];

interface HangWishModalProps {
  isOpen: boolean;
  selectedKind: number;
  submitting: boolean;
  onSelectKind: (kind: number) => void;
  onClose: () => void;
  onSubmit: (name: string, msg: string) => void;
}

export function HangWishModal({
  isOpen,
  selectedKind,
  submitting,
  onSelectKind,
  onClose,
  onSubmit,
}: HangWishModalProps) {
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;
  const activeOrnament = ORNAMENT_CATALOG[selectedKind] || ORNAMENT_CATALOG[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0e172a]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hang-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fffaf0] text-[#17332b] border border-[#ebd9be] shadow-2xl overflow-hidden">
        {/* Festive thin candy ribbon top accent */}
        <div
          className="h-1.5 w-full"
          style={{
            background:
              'repeating-linear-gradient(135deg, #e63946 0 12px, #fffaf0 12px 20px, #1f8a4c 20px 32px, #fffaf0 32px 40px)',
          }}
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#fff1d6] border border-[#f2d399] flex items-center justify-center shrink-0">
                <OrnamentIcon kind={selectedKind} className="w-8 h-8" />
              </div>
              <div>
                <h2 id="hang-title" className="font-display text-xl font-bold text-[#17332b] leading-tight">
                  Treo lời chúc lên cây
                </h2>
                <p className="text-xs text-[#5d766d] mt-0.5">{activeOrnament.label}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6a8279] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Cute Ornament Picker Grid */}
          <div className="grid grid-cols-8 gap-1.5 mb-4">
            {ORNAMENT_CATALOG.map((item) => {
              const active = selectedKind === item.index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectKind(item.index)}
                  title={item.label}
                  aria-label={item.label}
                  className={`h-10 rounded-xl flex items-center justify-center transition-colors border ${
                    active
                      ? 'bg-[#fff0cc] border-[#d97706] shadow-sm'
                      : 'bg-white border-[#eadcc6] hover:bg-[#fff6e5]'
                  }`}
                >
                  <OrnamentIcon kind={item.index} className="w-6 h-6" />
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(name.trim() || 'Ẩn danh', msg.trim() || 'Giáng sinh an lành & thật nhiều niềm vui!');
            }}
            className="space-y-3.5"
          >
            <div>
              <label htmlFor="wish-name" className="block text-xs font-semibold text-[#315247] mb-1">
                Tên của bạn
              </label>
              <input
                id="wish-name"
                type="text"
                maxLength={40}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Thảo Nhi"
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#e3d4bc] text-sm text-[#17332b] placeholder:text-[#96a69f] focus:outline-none focus:border-[#d62839]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="wish-msg" className="text-xs font-semibold text-[#315247]">
                  Lời chúc Giáng sinh
                </label>
                <span className="text-[11px] text-[#7b8e86] tabular-nums">{msg.length}/240</span>
              </div>
              <textarea
                id="wish-msg"
                rows={3}
                maxLength={240}
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Viết điều ước thật ấm áp gửi lên cây thông..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#e3d4bc] text-sm text-[#17332b] placeholder:text-[#96a69f] focus:outline-none focus:border-[#d62839] resize-none leading-relaxed"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_WISHES.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMsg(sample)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-[#f6ebd9] hover:bg-[#eedcc0] text-[#456358] transition-colors text-left"
                  >
                    + {sample.slice(0, 26)}...
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium text-[#557066] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors whitespace-nowrap"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#d62839] hover:bg-[#b81d2c] disabled:opacity-60 transition-colors whitespace-nowrap shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Đang treo...' : 'Treo lên cây'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

interface ReadWishModalProps {
  wish: WishOrnament | null;
  canRead: boolean;
  canDelete: boolean;
  onClose: () => void;
  onUnlockPreview: () => void;
  onDelete: (wish: WishOrnament) => void;
}

export function ReadWishModal({
  wish,
  canRead,
  canDelete,
  onClose,
  onUnlockPreview,
  onDelete,
}: ReadWishModalProps) {
  if (!wish) return null;
  const meta = ORNAMENT_CATALOG[wish.k] || ORNAMENT_CATALOG[0];
  const dateText = new Date(wish.t || Date.now()).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
  });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0e172a]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="read-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fffaf0] text-[#17332b] border border-[#ebd9be] shadow-2xl overflow-hidden">
        <div
          className="h-1.5 w-full"
          style={{
            background:
              'repeating-linear-gradient(135deg, #e63946 0 12px, #fffaf0 12px 20px, #1f8a4c 20px 32px, #fffaf0 32px 40px)',
          }}
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#fff1d6] border border-[#f2d399] flex items-center justify-center shrink-0">
                <OrnamentIcon kind={wish.k} className="w-8 h-8" />
              </div>
              <div>
                <h2 id="read-title" className="font-display text-xl font-bold text-[#17332b] leading-tight">
                  Từ {wish.name || 'Ẩn danh'}
                </h2>
                <p className="text-xs text-[#5d766d] mt-0.5 tabular-nums">
                  {meta.label} · Treo ngày {dateText}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-[#b81d2c] border border-dashed border-[#d99b9f] px-2 py-0.5 rounded">
                25/12
              </span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#6a8279] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="my-4 p-4 rounded-xl bg-white border border-[#e6d7bf]">
            {canRead ? (
              <p className="text-[15px] leading-relaxed text-[#17332b] whitespace-pre-wrap">{wish.msg}</p>
            ) : (
              <div className="flex flex-col items-start gap-3">
                <div className="flex items-center gap-2 text-sm text-[#8a2330] font-medium">
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>Lời chúc sẽ được mở vào ngày Giáng sinh 25/12.</span>
                </div>
                <button
                  type="button"
                  onClick={onUnlockPreview}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#f6ebd9] hover:bg-[#ebd9bc] text-[#17332b] transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Mở xem trước
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-3">
            {canDelete ? (
              <button
                type="button"
                onClick={() => onDelete(wish)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#b81d2c] hover:bg-[#fde8ea] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Gỡ đồ trang trí
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[#1f6e43] hover:bg-[#185735] transition-colors whitespace-nowrap"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface WishesListModalProps {
  isOpen: boolean;
  wishes: WishOrnament[];
  canRead: boolean;
  onClose: () => void;
  onFocusWish: (wish: WishOrnament) => void;
}

export function WishesListModal({
  isOpen,
  wishes,
  canRead,
  onClose,
  onFocusWish,
}: WishesListModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0e172a]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg max-h-[80vh] flex flex-col rounded-2xl bg-[#fffaf0] text-[#17332b] border border-[#ebd9be] shadow-2xl overflow-hidden">
        <div
          className="h-1.5 w-full shrink-0"
          style={{
            background:
              'repeating-linear-gradient(135deg, #e63946 0 12px, #fffaf0 12px 20px, #1f8a4c 20px 32px, #fffaf0 32px 40px)',
          }}
        />

        <div className="p-6 flex-1 flex flex-col min-h-0">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 id="list-title" className="font-display text-2xl font-bold text-[#17332b] leading-tight">
                Danh sách lời chúc
              </h2>
              <p className="text-xs text-[#5d766d] mt-1 tabular-nums">
                {wishes.length} điều ước trên cây · Chạm để xoay camera tới món đồ
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6a8279] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {wishes.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#5d766d]">
                Chưa có món đồ trang trí nào. Hãy chạm trực tiếp vào tán lá cây thông để treo lời chúc đầu tiên!
              </div>
            ) : (
              wishes.map((w) => {
                const meta = ORNAMENT_CATALOG[w.k] || ORNAMENT_CATALOG[0];
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onFocusWish(w)}
                    className="w-full text-left p-3.5 rounded-xl bg-white hover:bg-[#fff4de] border border-[#e6d7bf] transition-colors flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#fff6e5] border border-[#f2dfb8] flex items-center justify-center shrink-0">
                        <OrnamentIcon kind={w.k} className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#17332b] flex items-center gap-1.5">
                          <span className="truncate">{w.name || 'Ẩn danh'}</span>
                          <span className="text-xs font-normal text-[#6f877d]">· {meta.shortLabel}</span>
                        </div>
                        <p className="text-xs text-[#4b675d] mt-0.5 line-clamp-2">
                          {canRead ? w.msg : 'Lời chúc được giữ bí mật đến ngày 25/12'}
                        </p>
                      </div>
                    </div>
                    <Crosshair className="w-4 h-4 text-[#d62839] shrink-0 mt-1" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface ShareModalProps {
  isOpen: boolean;
  treeTitle: string;
  isShared: boolean;
  isOwner: boolean;
  shareUrl: string;
  publishing: boolean;
  onClose: () => void;
  onUpdateTitle: (title: string) => void;
  onPublishOrShare: (title: string) => Promise<void>;
  onCreateNewLocalTree: () => void;
}

export function ShareModal({
  isOpen,
  treeTitle,
  isShared,
  isOwner,
  shareUrl,
  publishing,
  onClose,
  onUpdateTitle,
  onPublishOrShare,
  onCreateNewLocalTree,
}: ShareModalProps) {
  const [draftTitle, setDraftTitle] = useState(treeTitle);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraftTitle(treeTitle);
      setCopied(false);
    }
  }, [isOpen, treeTitle]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback if clipboard unavailable
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0e172a]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fffaf0] text-[#17332b] border border-[#ebd9be] shadow-2xl overflow-hidden">
        <div
          className="h-1.5 w-full"
          style={{
            background:
              'repeating-linear-gradient(135deg, #e63946 0 12px, #fffaf0 12px 20px, #1f8a4c 20px 32px, #fffaf0 32px 40px)',
          }}
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 id="share-title" className="font-display text-2xl font-bold text-[#17332b] leading-tight">
                Chia sẻ cây thông
              </h2>
              <p className="text-xs text-[#5d766d] mt-1">
                {isShared
                  ? 'Bạn bè mở liên kết này sẽ thấy cùng một cây và treo được lời chúc.'
                  : 'Xuất bản cây thông của bạn để gửi liên kết cho bạn bè cùng trang trí.'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6a8279] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {(isOwner || !isShared) && (
            <div className="mb-4">
              <label htmlFor="tree-name-input" className="block text-xs font-semibold text-[#315247] mb-1">
                Tên cây thông
              </label>
              <div className="flex gap-2">
                <input
                  id="tree-name-input"
                  type="text"
                  maxLength={60}
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#e3d4bc] text-sm text-[#17332b] focus:outline-none focus:border-[#d62839]"
                />
                {isShared && isOwner && (
                  <button
                    type="button"
                    onClick={() => onUpdateTitle(draftTitle.trim() || 'Cây thông của tôi')}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#f6ebd9] hover:bg-[#ebd9bc] text-[#17332b] transition-colors whitespace-nowrap"
                  >
                    Lưu tên
                  </button>
                )}
              </div>
            </div>
          )}

          {isShared ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-[#e3d4bc]">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Liên kết chia sẻ cây thông"
                  className="flex-1 bg-transparent px-1.5 text-xs text-[#17332b] focus:outline-none truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1f6e43] text-white hover:bg-[#185735] transition-colors whitespace-nowrap shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Đã chép' : 'Sao chép'}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onCreateNewLocalTree();
                    onClose();
                  }}
                  className="text-xs text-[#5d766d] hover:text-[#17332b] underline underline-offset-4"
                >
                  Tạo cây mới của riêng tôi
                </button>

                {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                  <button
                    type="button"
                    onClick={() => {
                      void navigator
                        .share({
                          title: draftTitle || 'Cây thông của tôi',
                          text: 'Ghé trang trí cây thông Giáng sinh 3D cùng mình nhé!',
                          url: shareUrl,
                        })
                        .catch(() => {});
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#d62839] hover:bg-[#b81d2c] text-white transition-colors whitespace-nowrap"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    Gửi qua ứng dụng
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-sm font-medium text-[#557066] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors"
              >
                Đóng
              </button>
              <button
                type="button"
                disabled={publishing}
                onClick={() => void onPublishOrShare(draftTitle.trim() || 'Cây thông của tôi')}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-[#d62839] hover:bg-[#b81d2c] text-white disabled:opacity-60 transition-colors whitespace-nowrap"
              >
                <Share2 className="w-4 h-4" />
                {publishing ? 'Đang tạo liên kết...' : 'Tạo liên kết chia sẻ'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface VillageWishModalProps {
  house: import('../types/tree').VillageHouseInfo | null;
  visitedCount: number;
  totalHouses: number;
  onClose: () => void;
  onVisitNext: () => void;
}

export function VillageWishModal({
  house,
  visitedCount,
  totalHouses,
  onClose,
  onVisitNext,
}: VillageWishModalProps) {
  const [wishIndex, setWishIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (house) {
      setWishIndex(Math.floor(Math.random() * Math.max(1, house.wishes.length)));
      setShowTranslation(false);
      setCopied(false);
    }
  }, [house]);

  if (!house) return null;

  const entry = house.wishes[wishIndex % house.wishes.length] || {
    en: 'Merry Christmas and a Happy New Year!',
    vi: 'Chúc mừng Giáng sinh an lành và Năm mới hạnh phúc!',
  };

  const handleCopyEnglish = async () => {
    try {
      await navigator.clipboard.writeText(`${entry.en} — ${house.name}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0e172a]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="village-wish-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-[#fffaf0] text-[#17332b] border border-[#ebd9be] shadow-2xl overflow-hidden">
        <div
          className="h-1.5 w-full"
          style={{
            background:
              'repeating-linear-gradient(135deg, #e63946 0 12px, #fffaf0 12px 20px, #1f8a4c 20px 32px, #fffaf0 32px 40px)',
          }}
        />

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-[#6f877d] tabular-nums">
                {house.subtitle} · {visitedCount}/{totalHouses} đã ghé
              </p>
              <h2
                id="village-wish-title"
                className="font-display text-2xl font-bold text-[#17332b] leading-tight mt-0.5 truncate"
              >
                {house.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6a8279] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors shrink-0"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#e6d7bf] space-y-3">
            <p className="text-base sm:text-[17px] leading-relaxed font-medium text-[#17332b]">
              “{entry.en}”
            </p>
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#f2e6d3] text-xs text-[#6f877d]">
              <span>Warm wishes from {house.name}</span>
              <button
                type="button"
                onClick={() => setShowTranslation((prev) => !prev)}
                className="text-xs font-medium text-[#1f6e43] hover:text-[#154f2f] underline underline-offset-4 whitespace-nowrap"
              >
                {showTranslation ? 'Ẩn dịch' : 'Dịch tiếng Việt'}
              </button>
            </div>
            {showTranslation && (
              <p className="text-xs leading-relaxed text-[#4b675d] pt-1">{entry.vi}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
            <div className="flex items-center gap-1.5">
              {house.wishes.length > 1 && (
                <button
                  type="button"
                  onClick={() => setWishIndex((prev) => (prev + 1) % house.wishes.length)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-[#f6ebd9] hover:bg-[#ebd9bc] text-[#17332b] transition-colors whitespace-nowrap"
                >
                  Lời chúc khác
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleCopyEnglish()}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-[#f6ebd9] hover:bg-[#ebd9bc] text-[#17332b] transition-colors whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1f6e43]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Đã chép' : 'Sao chép'}
              </button>
            </div>

            <button
              type="button"
              onClick={onVisitNext}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#d62839] hover:bg-[#b81d2c] transition-colors whitespace-nowrap shadow-sm"
            >
              Ghé nhà tiếp theo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface VillageMapModalProps {
  isOpen: boolean;
  sceneLabel: string;
  houses: VillageHouseInfo[];
  visitedHouseIds: string[];
  onClose: () => void;
  onSelectHouse: (house: VillageHouseInfo) => void;
}

export function VillageMapModal({
  isOpen,
  sceneLabel,
  houses,
  visitedHouseIds,
  onClose,
  onSelectHouse,
}: VillageMapModalProps) {
  if (!isOpen) return null;

  const visitedSet = new Set(visitedHouseIds);
  const visitedCount = houses.filter((h) => visitedSet.has(h.id)).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0e172a]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="village-map-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[82vh] flex flex-col rounded-2xl bg-[#fffaf0] text-[#17332b] border border-[#ebd9be] shadow-2xl overflow-hidden">
        <div
          className="h-1.5 w-full shrink-0"
          style={{
            background:
              'repeating-linear-gradient(135deg, #e63946 0 12px, #fffaf0 12px 20px, #1f8a4c 20px 32px, #fffaf0 32px 40px)',
          }}
        />

        <div className="p-6 flex-1 flex flex-col min-h-0">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h2 id="village-map-title" className="font-display text-2xl font-bold text-[#17332b] leading-tight">
                {sceneLabel} · Các ngôi nhà Noel
              </h2>
              <p className="text-xs text-[#5d766d] mt-1 tabular-nums">
                Đã ghé {visitedCount}/{houses.length} ngôi nhà · Chọn một ngôi nhà để đến tận hiên nhận lời chúc tiếng Anh
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6a8279] hover:text-[#17332b] hover:bg-[#f2e6d3] transition-colors"
              aria-label="Đóng"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5 pr-1">
            {houses.map((house) => {
              const isVisited = visitedSet.has(house.id);
              const sampleWish = house.wishes[0]?.en || 'Merry Christmas!';
              return (
                <button
                  key={house.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectHouse(house);
                  }}
                  className="text-left p-3.5 rounded-xl bg-white hover:bg-[#fff4de] border border-[#e6d7bf] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isVisited ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fef3c7] text-[#b45309]'
                        }`}
                      >
                        {isVisited ? <Check className="w-4 h-4" /> : <Home className="w-4 h-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#17332b] truncate">{house.name}</p>
                        <p className="text-[11px] text-[#6f877d] truncate">{house.subtitle}</p>
                      </div>
                    </div>
                    <MapPin className="w-3.5 h-3.5 text-[#d62839] shrink-0 mt-1" />
                  </div>
                  <p className="text-[11px] italic text-[#4b675d] line-clamp-2">“{sampleWish}”</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
