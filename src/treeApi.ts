import { signInAnonymously } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import type { LightMode, SharedTreePublic, WishOrnament } from './types/tree';

/**
 * Thay thế cho các API /api/trees của server.ts.
 * Dữ liệu lưu trên Firestore:
 *   trees/{treeId}                 { title, lightMode, ownerUid, createdAt }
 *   trees/{treeId}/wishes/{wishId} { x, y, z, k, name, msg, t, authorUid }
 * Mỗi người dùng được đăng nhập ẩn danh (anonymous) để biết ai là chủ cây,
 * ai là người viết thiệp (chỉ họ mới gỡ được thiệp của mình).
 */

export async function getUid(): Promise<string> {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser.uid;
  const cred = await signInAnonymously(auth);
  return cred.user.uid;
}

interface TreeDoc {
  title: string;
  lightMode: LightMode;
  ownerUid: string;
}

interface WishDoc {
  id: string;
  x: number;
  y: number;
  z: number;
  k: number;
  name: string;
  msg: string;
  t: number;
  authorUid: string;
}

/** Theo dõi cây thông realtime: có thiệp mới là cập nhật ngay, không cần tải lại. */
export function subscribeTree(
  treeId: string,
  onTree: (tree: SharedTreePublic) => void,
  onError: () => void,
): () => void {
  let stopped = false;
  let uid = '';
  let treeData: TreeDoc | null = null;
  let wishDocs: WishDoc[] | null = null;

  const emit = () => {
    if (stopped || !treeData || !wishDocs) return;
    const isOwner = !!uid && treeData.ownerUid === uid;
    const wishes: WishOrnament[] = wishDocs.map((w) => ({
      id: w.id,
      x: w.x,
      y: w.y,
      z: w.z,
      k: w.k,
      name: w.name,
      msg: w.msg,
      t: w.t,
      canDelete: isOwner || (!!uid && w.authorUid === uid),
    }));
    onTree({
      id: treeId,
      title: treeData.title,
      lightMode: treeData.lightMode,
      isOwner,
      wishes,
    } as SharedTreePublic);
  };

  // Cây công khai: đọc ngay, không cần chờ đăng nhập
  const unsubTree = onSnapshot(
    doc(db, 'trees', treeId),
    { includeMetadataChanges: true },
    (snap) => {
      if (!snap.exists()) {
        // Snapshot từ cache có thể rỗng tạm thời: chờ server xác nhận
        if (snap.metadata.fromCache) return;
        onError();
        return;
      }
      treeData = snap.data() as TreeDoc;
      emit();
    },
    (err) => {
      // Lỗi kết nối/quyền: ghi log, không coi là "cây không tồn tại"
      console.error('subscribeTree(tree) error:', err);
    },
  );

  const unsubWishes = onSnapshot(
    query(collection(db, 'trees', treeId, 'wishes'), orderBy('t')),
    (snap) => {
      wishDocs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WishDoc, 'id'>) }));
      emit();
    },
    (err) => {
      console.error('subscribeTree(wishes) error:', err);
    },
  );

  // Lấy uid song song; nếu đăng nhập lỗi thì vẫn xem được cây (chỉ không phải chủ)
  getUid()
    .then((u) => {
      if (stopped) return;
      uid = u;
      emit();
    })
    .catch((err) => console.error('getUid error:', err));

  return () => {
    stopped = true;
    unsubTree();
    unsubWishes();
  };
}

/** Tạo liên kết chia sẻ: đưa cây thông cá nhân lên Firestore. */
export async function publishTree(
  title: string,
  lightMode: LightMode,
  wishes: WishOrnament[],
): Promise<SharedTreePublic> {
  const uid = await getUid();
  const treeRef = doc(collection(db, 'trees'));
  const safeTitle = (title || 'Cây thông của tôi').slice(0, 60);
  const batch = writeBatch(db);
  batch.set(treeRef, {
    title: safeTitle,
    lightMode,
    ownerUid: uid,
    createdAt: Date.now(),
  });

  const published: WishOrnament[] = [];
  wishes.slice(0, 400).forEach((w) => {
    const wishRef = doc(collection(treeRef, 'wishes'));
    const name = (w.name || 'Ẩn danh').slice(0, 40);
    const msg = (w.msg || 'Giáng sinh an lành! 🎄').slice(0, 300);
    batch.set(wishRef, {
      x: Number(w.x),
      y: Number(w.y),
      z: Number(w.z),
      k: Number(w.k) || 0,
      name,
      msg,
      t: Number(w.t) || Date.now(),
      authorUid: uid,
    });
    published.push({ ...w, id: wishRef.id, name, msg, canDelete: true });
  });

  await batch.commit();
  return {
    id: treeRef.id,
    title: safeTitle,
    lightMode,
    isOwner: true,
    wishes: published,
  } as SharedTreePublic;
}

export async function addWish(
  treeId: string,
  data: { x: number; y: number; z: number; k: number; name: string; msg: string },
): Promise<void> {
  const uid = await getUid();
  await addDoc(collection(db, 'trees', treeId, 'wishes'), {
    x: data.x,
    y: data.y,
    z: data.z,
    k: data.k,
    name: (data.name || 'Ẩn danh').slice(0, 40),
    msg: (data.msg || 'Giáng sinh an lành! 🎄').slice(0, 300),
    t: Date.now(),
    authorUid: uid,
  });
}

export async function deleteWish(treeId: string, wishId: string): Promise<void> {
  await getUid();
  await deleteDoc(doc(db, 'trees', treeId, 'wishes', wishId));
}

export async function updateTree(
  treeId: string,
  patch: { title?: string; lightMode?: LightMode },
): Promise<void> {
  await getUid();
  const clean: Record<string, string> = {};
  if (patch.title !== undefined) clean.title = patch.title.slice(0, 60);
  if (patch.lightMode !== undefined) clean.lightMode = patch.lightMode;
  await updateDoc(doc(db, 'trees', treeId), clean);
}
