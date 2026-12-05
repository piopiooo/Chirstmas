import * as THREE from 'three';
import type { EnglishWishEntry, VillageHouseInfo } from '../types/tree';
import { groundHeightAt } from './terrain';
import type { ProceduralTexturePack } from './textures';

export type VillageHouseStyle =
  | 'postoffice'
  | 'bakery'
  | 'chapel'
  | 'workshop'
  | 'teahouse'
  | 'stables'
  | 'conservatory'
  | 'bookshop'
  | 'lodge'
  | 'pavilion';

interface HouseSpec {
  id: string;
  name: string;
  subtitle: string;
  x: number;
  z: number;
  rotY: number;
  style: VillageHouseStyle;
  wallTint: number;
  roofHex: number;
  scale: number;
  wishes: EnglishWishEntry[];
}

export interface InteractiveHouseTarget {
  info: VillageHouseInfo;
  group: THREE.Group;
  beacon: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  baseBeaconY: number;
}

export const VILLAGE_HOUSE_SPECS: HouseSpec[] = [
  {
    id: 'house-postoffice',
    name: "Santa's Post Office",
    subtitle: 'North Pole Mail & Letters',
    x: -9.2,
    z: -6.8,
    rotY: 0.62,
    style: 'postoffice',
    wallTint: 0xfff0dd,
    roofHex: 0xb91c2c,
    scale: 1.38,
    wishes: [
      {
        en: 'May the magic of Christmas fill every corner of your home with warmth, laughter, and endless love. Merry Christmas & Happy New Year!',
        vi: 'Chúc phép màu Giáng sinh sưởi ấm từng góc nhỏ trong ngôi nhà bạn bằng niềm vui, tiếng cười và yêu thương trọn vẹn.',
      },
      {
        en: 'Sending you a sleigh full of happiness, good health, and bright new beginnings stamped straight from the North Pole!',
        vi: 'Gửi đến bạn cả cỗ xe tuần lộc đầy ắp hạnh phúc, sức khỏe và những khởi đầu rực rỡ từ Bắc Cực!',
      },
      {
        en: 'May every letter you write this winter turn into an unforgettable memory with the people you treasure most.',
        vi: 'Mong mọi lá thư bạn viết mùa đông này đều hóa thành kỷ niệm khó quên bên những người bạn trân quý nhất.',
      },
    ],
  },
  {
    id: 'house-bakery',
    name: "Mrs. Claus's Bakery",
    subtitle: 'Gingerbread & Warm Cocoa',
    x: 9.4,
    z: -6.6,
    rotY: -0.64,
    style: 'bakery',
    wallTint: 0xc97b44,
    roofHex: 0x99242c,
    scale: 1.36,
    wishes: [
      {
        en: 'Wishing you a season sprinkled with sweet moments, warm cocoa by the fire, and joyful memories that stay with you all year long.',
        vi: 'Chúc bạn một mùa lễ hội ngọt ngào với tách cacao ấm bên lò sưởi và những ký ức rạng rỡ suốt cả năm.',
      },
      {
        en: 'May your days be merry, your cookies warm from the oven, and your heart wrapped in cozy winter peace!',
        vi: 'Chúc những ngày của bạn luôn rộn ràng tiếng cười, bánh gừng thơm lừng và trái tim thật bình yên ấm áp!',
      },
      {
        en: 'Life is sweeter when shared with loved ones—wishing you comfort, kindness, and magic this Christmas Eve.',
        vi: 'Cuộc sống ngọt ngào hơn khi sẻ chia cùng người thương—chúc bạn đêm Noel an lành và ngập tràn phép màu.',
      },
    ],
  },
  {
    id: 'house-chapel',
    name: 'Starlight Bell Chapel',
    subtitle: 'Carols & Midnight Chimes',
    x: -16.8,
    z: -13.6,
    rotY: 0.68,
    style: 'chapel',
    wallTint: 0xf1e8dc,
    roofHex: 0x334155,
    scale: 1.46,
    wishes: [
      {
        en: 'Peace on Earth, goodwill to all. May this silent, starry Christmas night bring serenity to your heart and light to every path ahead.',
        vi: 'Bình an nơi trần thế. Chúc đêm Giáng sinh đầy sao mang lại sự tĩnh tại cho tâm hồn và ánh sáng soi đường phía trước.',
      },
      {
        en: 'As the midnight bells chime softly across the snow, may hope renew your spirit and guide you toward brighter tomorrows.',
        vi: 'Khi tiếng chuông nửa đêm ngân vang giữa trời tuyết, mong niềm hy vọng sẽ dẫn lối bạn tới những ngày mai tươi sáng.',
      },
      {
        en: 'May grace, harmony, and gentle warmth embrace you and your family throughout this blessed holiday season.',
        vi: 'Chúc sự bình yên, hòa hợp và hơi ấm dịu dàng luôn ôm trọn bạn và gia đình trong mùa Giáng sinh này.',
      },
    ],
  },
  {
    id: 'house-workshop',
    name: 'North Elf Workshop',
    subtitle: 'Handcrafted Toys & Wonders',
    x: 16.4,
    z: -13.2,
    rotY: -0.7,
    style: 'workshop',
    wallTint: 0x2c734d,
    roofHex: 0xb91c1c,
    scale: 1.42,
    wishes: [
      {
        en: 'Never lose the childlike wonder of believing in magic. May every wish you hang beneath the tree come brightly true!',
        vi: 'Đừng bao giờ đánh mất niềm tin hồn nhiên vào phép màu. Chúc mọi điều ước bạn treo trên cây thông đều thành hiện thực!',
      },
      {
        en: 'Crafted with joy and tied with a golden bow: wishing you endless creativity, laughter, and playful surprises!',
        vi: 'Gói trọn bằng niềm vui và thắt chiếc nơ vàng: chúc bạn thật nhiều sáng tạo, tiếng cười và bất ngờ dễ thương!',
      },
      {
        en: 'May the spirit of giving bring double the happiness back to your doorstep all through the coming year.',
        vi: 'Mong tinh thần sẻ chia mùa Noel sẽ mang niềm vui nhân đôi trở lại bên ngưỡng cửa nhà bạn suốt năm mới.',
      },
    ],
  },
  {
    id: 'house-teahouse',
    name: 'Winterberry Tea House',
    subtitle: 'Spiced Cider & Pine Fireside',
    x: -14.8,
    z: 2.2,
    rotY: 1.15,
    style: 'teahouse',
    wallTint: 0xf7e3ca,
    roofHex: 0x8a3114,
    scale: 1.34,
    wishes: [
      {
        en: 'Stay cozy, stay bright, and cherish the quiet joy of winter evenings wrapped in kindness and good company.',
        vi: 'Hãy luôn ấm áp, rạng ngời và tận hưởng niềm vui êm đềm của những buổi tối mùa đông bên bạn hiền.',
      },
      {
        en: 'Here is a warm cup of winter cheer to melt away every worry—may your holidays overflow with calm and delight.',
        vi: 'Gửi bạn một tách trà ấm áp xua tan mọi âu lo—chúc kỳ nghỉ của bạn ngập tràn bình yên và niềm vui.',
      },
      {
        en: 'May gentle snowflakes bring fresh joy and every warm conversation leave your heart smiling.',
        vi: 'Chúc những bông tuyết nhẹ nhàng mang tới niềm vui mới và mọi cuộc trò chuyện đều khiến tim bạn mỉm cười.',
      },
    ],
  },
  {
    id: 'house-stables',
    name: 'Reindeer Stables',
    subtitle: 'Dasher, Dancer & Rudolph',
    x: 15.4,
    z: 2.6,
    rotY: -1.18,
    style: 'stables',
    wallTint: 0xc92b39,
    roofHex: 0x52311a,
    scale: 1.38,
    wishes: [
      {
        en: 'May your spirit soar as high as Dasher and Dancer through snowy skies—wishing you courage, adventure, and bright horizons!',
        vi: 'Chúc tinh thần bạn bay cao như đàn tuần lộc giữa bầu trời tuyết—luôn tràn đầy dũng khí, phiêu lưu và chân trời rực rỡ!',
      },
      {
        en: "Just like Rudolph's glowing nose, may your kindness shine brightly and light the way for everyone around you.",
        vi: 'Như chiếc mũi đỏ tỏa sáng của Rudolph, mong lòng tốt của bạn luôn rực rỡ soi đường cho mọi người xung quanh.',
      },
      {
        en: 'Buckle up for a wonderful New Year filled with bold dreams, safe travels, and joyous milestones!',
        vi: 'Sẵn sàng cho một năm mới tuyệt vời ngập tràn ước mơ lớn, những chuyến đi bình an và dấu mốc rực rỡ!',
      },
    ],
  },
  {
    id: 'house-conservatory',
    name: 'Snowflake Conservatory',
    subtitle: 'Evergreen Glass & Starlight',
    x: -10.8,
    z: 10.6,
    rotY: 2.28,
    style: 'conservatory',
    wallTint: 0xe0eeff,
    roofHex: 0x1e563e,
    scale: 1.32,
    wishes: [
      {
        en: 'Just like every falling snowflake is one of a kind, may your holidays sparkle with moments uniquely precious to you.',
        vi: 'Như mỗi bông tuyết đều mang vẻ đẹp độc nhất, chúc mùa lễ hội của bạn lấp lánh những khoảnh khắc quý giá riêng.',
      },
      {
        en: 'May your dreams bloom quietly even in the heart of winter, welcoming spring with strength and grace.',
        vi: 'Mong những ước mơ của bạn lặng lẽ đâm chồi ngay giữa mùa đông lạnh giá, đón chờ mùa xuân rực rỡ.',
      },
      {
        en: 'Wishing you crystal-clear joy, shimmering mornings, and a peaceful spirit beneath the winter stars.',
        vi: 'Chúc bạn niềm vui trong trẻo, những sớm mai lấp lánh và tâm hồn thanh thản dưới bầu trời sao mùa đông.',
      },
    ],
  },
  {
    id: 'house-bookshop',
    name: 'Lantern Bookshop',
    subtitle: 'Holiday Tales & Carols',
    x: 11.2,
    z: 10.8,
    rotY: -2.28,
    style: 'bookshop',
    wallTint: 0xedc694,
    roofHex: 0x763022,
    scale: 1.34,
    wishes: [
      {
        en: 'May the chapters of your coming year be written with hope, health, and heartwarming stories shared with the ones you love.',
        vi: 'Chúc những trang sách năm mới của bạn được viết nên bằng hy vọng, sức khỏe và câu chuyện ấm áp bên người thân yêu.',
      },
      {
        en: 'Every winter evening holds a little magic waiting to be discovered—happy reading and Merry Christmas!',
        vi: 'Mỗi buổi tối mùa đông đều ẩn chứa phép màu chờ bạn mở ra—chúc bạn đọc thật vui và Giáng sinh an lành!',
      },
      {
        en: 'Sending you timeless wisdom, cozy blankets, and quiet pages filled with gratitude and joy.',
        vi: 'Gửi đến bạn những trang sách an yên, chiếc chăn ấm và lòng biết ơn ngập tràn niềm vui.',
      },
    ],
  },
  {
    id: 'house-lodge',
    name: 'Frosty Pine Lodge',
    subtitle: 'Mountain Hearth & Firewood',
    x: -20.5,
    z: -5.4,
    rotY: 1.35,
    style: 'lodge',
    wallTint: 0x9c5c32,
    roofHex: 0x8a2229,
    scale: 1.44,
    wishes: [
      {
        en: 'From our warm hearth to yours: may laughter echo through your halls and every cold winter day feel wonderfully golden.',
        vi: 'Từ bếp lửa ấm nhà chúng tôi gửi đến bạn: chúc tiếng cười vang khắp mái nhà và mỗi ngày đông đều ấm áp ánh vàng.',
      },
      {
        en: 'Wishing you sturdy health, deep friendships, and a shelter full of warmth whenever winter winds blow.',
        vi: 'Chúc bạn sức khỏe dồi dào, tình bạn bền chặt và một mái ấm trọn vẹn mỗi khi gió đông về.',
      },
      {
        en: 'May your home always be a haven of peace, gratitude, and cheerful holiday feasts!',
        vi: 'Mong ngôi nhà bạn luôn là bến đỗ của bình yên, lòng biết ơn và những bữa tiệc lễ hội sum vầy!',
      },
    ],
  },
  {
    id: 'house-pavilion',
    name: 'Starlight Gazebo',
    subtitle: 'Northern Lights Outlook',
    x: 0.2,
    z: -16.2,
    rotY: 0.0,
    style: 'pavilion',
    wallTint: 0xd92638,
    roofHex: 0xb81d2c,
    scale: 1.42,
    wishes: [
      {
        en: 'Let the joyful bells ring out! Wishing you harmony, radiant health, and a symphony of happiness this Christmas season.',
        vi: 'Hãy để tiếng chuông hân hoan ngân vang! Chúc bạn sự hài hòa, sức khỏe rạng rỡ và bản hòa ca hạnh phúc mùa Noel.',
      },
      {
        en: 'Look up at the winter sky and make your brightest wish—this starry season belongs to joy and hope!',
        vi: 'Hãy ngước nhìn bầu trời đêm và gửi điều ước rực rỡ nhất—mùa sao này thuộc về niềm vui và hy vọng!',
      },
      {
        en: 'Merry Christmas and a Happy New Year filled with music, friendship, and sparkling wonder!',
        vi: 'Chúc mừng Giáng sinh và Năm mới ngập tràn âm nhạc, tình bạn và những điều kỳ diệu lấp lánh!',
      },
    ],
  },
  {
    id: 'house-cocoa',
    name: 'Candy Cane Cocoa Cabin',
    subtitle: 'Marshmallows & Peppermint',
    x: 20.6,
    z: -5.2,
    rotY: -1.35,
    style: 'bakery',
    wallTint: 0xffe4d6,
    roofHex: 0xc81e30,
    scale: 1.4,
    wishes: [
      {
        en: 'May your mug be overflowing with sweet marshmallows, your home glowing with candlelight, and your heart full of peace.',
        vi: 'Chúc tách cacao của bạn luôn ngọt ngào ấm áp, mái nhà rực rỡ ánh nến và trái tim đong đầy bình an.',
      },
      {
        en: 'Warmest Christmas blessings to you—may every snowy morning start with excitement and gratitude!',
        vi: 'Gửi bạn những lời chúc Giáng sinh ấm áp nhất—chúc mỗi sớm mai mùa đông đều bắt đầu bằng niềm hân hoan!',
      },
      {
        en: 'Cheers to cozy sweaters, twinkling stars, and unforgettable winter nights with friends!',
        vi: 'Chúc mừng những chiếc áo len ấm áp, bầu trời đầy sao lấp lánh và những đêm đông đáng nhớ bên bạn bè!',
      },
    ],
  },
  {
    id: 'house-inn',
    name: 'Snowbell Village Inn',
    subtitle: 'Lanterns & Cozy Fireplace',
    x: -7.8,
    z: -16.8,
    rotY: 0.35,
    style: 'lodge',
    wallTint: 0xf4dec4,
    roofHex: 0x1e563e,
    scale: 1.38,
    wishes: [
      {
        en: 'Welcome home for the holidays! May every traveler find warmth, comfort, and true joy this Christmas.',
        vi: 'Chào mừng bạn về nhà đón lễ! Mong mọi lữ khách đều tìm thấy hơi ấm, sự bình yên và niềm vui đích thực mùa Noel.',
      },
      {
        en: 'May the golden glow of Christmas lanterns guide good fortune and happiness straight to your door.',
        vi: 'Chúc ánh sáng vàng ấm của đèn lồng Giáng sinh dẫn lối may mắn và hạnh phúc đến tận cửa nhà bạn.',
      },
      {
        en: 'Wishing you a joyful holiday season and a peaceful, prosperous New Year!',
        vi: 'Chúc bạn một mùa Giáng sinh ngập tràn niềm vui và một Năm mới bình an, thịnh vượng!',
      },
    ],
  },
];

export const FIREWORKS_COTTAGE_WISHES: Array<{ name: string; subtitle: string; wishes: EnglishWishEntry[] }> = [
  {
    name: 'Gingerbread & Stollen Bakery',
    subtitle: 'Christmas Market Lane',
    wishes: [
      {
        en: 'May your Christmas glow with the scent of cinnamon, roasted chestnuts, and joyful laughter under twinkling market lights!',
        vi: 'Chúc Giáng sinh của bạn thơm hương quế ấm áp và ngập tràn tiếng cười dưới ánh đèn chợ đêm rực rỡ!',
      },
      {
        en: 'Wishing you sweet surprises, warm hugs, and festive cheer around every corner!',
        vi: 'Chúc bạn thật nhiều bất ngờ ngọt ngào, những cái ôm ấm áp và niềm vui lễ hội khắp mọi nẻo đường!',
      },
    ],
  },
  {
    name: 'Peppermint Gift Emporium',
    subtitle: 'Christmas Market Lane',
    wishes: [
      {
        en: 'Wrapped with ribbon and sealed with cheer: wishing you love, health, and bright adventures all through the New Year!',
        vi: 'Gói bằng ruy băng và niêm phong niềm vui: chúc bạn tình yêu, sức khỏe và những chuyến phiêu lưu rạng rỡ suốt năm mới!',
      },
      {
        en: 'May the kindness you share this winter return to you a hundredfold in smiles and blessings!',
        vi: 'Mong sự tử tế bạn trao đi mùa đông này sẽ quay trở lại gấp trăm lần bằng nụ cười và hạnh phúc!',
      },
    ],
  },
  {
    name: 'Evergreen Garland Shop',
    subtitle: 'Christmas Market Lane',
    wishes: [
      {
        en: 'Like evergreen pines in winter snow, may your hope and happiness stay vibrant all year round. Merry Christmas!',
        vi: 'Như thông xanh vững vàng giữa tuyết trắng, chúc niềm hy vọng và hạnh phúc của bạn luôn tươi xanh quanh năm!',
      },
      {
        en: 'Peace, joy, and golden starlight to brighten your holidays from start to finish!',
        vi: 'Bình an, niềm vui và ánh sao vàng rực rỡ thắp sáng kỳ nghỉ của bạn từ đầu đến cuối!',
      },
    ],
  },
  {
    name: 'Midnight Fireworks Chalet',
    subtitle: 'Christmas Market Lane',
    wishes: [
      {
        en: 'May your New Year burst with color, triumph, and dazzling moments just like midnight fireworks over the square!',
        vi: 'Chúc năm mới của bạn bùng nổ sắc màu, thành công và những khoảnh khắc rực rỡ như pháo hoa trên quảng trường!',
      },
      {
        en: 'Cheers to sparkling dreams, courageous steps, and a bright year ahead!',
        vi: 'Nâng ly chúc mừng những giấc mơ lấp lánh, bước tiến vững vàng và một năm mới thật rạng ngời!',
      },
    ],
  },
];

export interface VillageWorldSystem {
  group: THREE.Group;
  interactiveHouses: InteractiveHouseTarget[];
  update: (elapsedSec: number, animateMotion: boolean) => void;
  setVisitedIds: (visitedIds: Set<string>) => void;
  dispose: () => void;
}

export function buildVastChristmasVillage(textures: ProceduralTexturePack): VillageWorldSystem {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const group = new THREE.Group();
  const interactiveHouses: InteractiveHouseTarget[] = [];

  // Shared materials
  const stoneMat = track(new THREE.MeshStandardMaterial({ color: 0x7c746e, roughness: 0.92 }));
  const cobblePathTex = textures.cobbleMap.clone();
  cobblePathTex.repeat.set(1.5, 6);
  cobblePathTex.needsUpdate = true;
  track(cobblePathTex);
  const pathMat = track(
    new THREE.MeshStandardMaterial({ map: cobblePathTex, color: 0xdfd3c7, roughness: 0.85 }),
  );
  const darkTimberMat = track(new THREE.MeshStandardMaterial({ color: 0x452512, roughness: 0.88 }));
  const timberMat = track(new THREE.MeshStandardMaterial({ color: 0x6f4021, roughness: 0.84 }));
  const snowMat = track(new THREE.MeshStandardMaterial({ color: 0xfffaf3, roughness: 0.88 }));
  const redMat = track(new THREE.MeshStandardMaterial({ color: 0xd92638, roughness: 0.72 }));
  const emeraldMat = track(new THREE.MeshStandardMaterial({ color: 0x187942, roughness: 0.78 }));
  const goldMat = track(new THREE.MeshStandardMaterial({ color: 0xf6c945, metalness: 0.8, roughness: 0.22 }));
  const pineMat = track(
    new THREE.MeshStandardMaterial({ map: textures.pineMap, color: 0xd9f5e0, roughness: 0.88 }),
  );
  const warmGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffeba8,
      emissive: 0xffa62b,
      emissiveIntensity: 2.25,
      roughness: 0.2,
    }),
  );
  const candyMat = track(
    new THREE.MeshStandardMaterial({ map: textures.candyStripeMap, roughness: 0.45 }),
  );
  const ironMat = track(new THREE.MeshStandardMaterial({ color: 0x222733, metalness: 0.65, roughness: 0.4 }));
  const carrotMat = track(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55 }));

  // Shared geometries
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.55, 0);
  gableShape.lineTo(1.55, 0);
  gableShape.lineTo(0, 1.18);
  gableShape.closePath();
  const gableGeo = track(new THREE.ExtrudeGeometry(gableShape, { depth: 2.25, bevelEnabled: false }));
  gableGeo.translate(0, 0, -1.125);

  const roofSlopeGeo = track(new THREE.BoxGeometry(1.98, 0.11, 2.48));
  const snowSlopeGeo = track(new THREE.BoxGeometry(2.04, 0.11, 2.54));
  const chimneyGeo = track(new THREE.BoxGeometry(0.36, 1.0, 0.36));
  const chimneyCapGeo = track(new THREE.BoxGeometry(0.45, 0.12, 0.45));
  const wreathGeo = track(new THREE.TorusGeometry(0.18, 0.05, 8, 14));
  const bowGeo = track(new THREE.OctahedronGeometry(0.065, 0));
  const beaconGeo = track(new THREE.OctahedronGeometry(0.24, 0));
  const eaveBulbGeo = track(new THREE.SphereGeometry(0.05, 8, 8));
  const giftBoxGeo = track(new THREE.BoxGeometry(0.32, 0.3, 0.32));
  const giftRibGeo = track(new THREE.BoxGeometry(0.34, 0.32, 0.06));
  const lampPostGeo = track(new THREE.CylinderGeometry(0.045, 0.075, 2.35, 8));
  const lampHeadGeo = track(new THREE.CylinderGeometry(0.16, 0.1, 0.28, 6));
  const stepStoneGeo = track(new THREE.CylinderGeometry(0.42, 0.46, 0.07, 10));

  const animatedLights: Array<{ mat: THREE.MeshStandardMaterial; phase: number }> = [];
  const smokePuffs: Array<{ mesh: THREE.Mesh; origin: THREE.Vector3; phase: number }> = [];
  const smokeGeo = track(new THREE.SphereGeometry(0.13, 8, 8));
  const smokeMatBase = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff5ea,
      transparent: true,
      opacity: 0.42,
      roughness: 1,
      depthWrite: false,
    }),
  );

  // 1. Build 10 Scattered Christmas Cottages & Landmarks Across the Valley
  VILLAGE_HOUSE_SPECS.forEach((spec, idx) => {
    const gy = groundHeightAt(spec.x, spec.z);
    const houseGroup = new THREE.Group();
    houseGroup.position.set(spec.x, gy, spec.z);
    houseGroup.rotation.y = spec.rotY;
    houseGroup.scale.setScalar(spec.scale);
    houseGroup.userData.houseId = spec.id;

    const wallMat = track(
      new THREE.MeshStandardMaterial({
        map: textures.cottageWallMap,
        color: spec.wallTint,
        roughness: 0.8,
      }),
    );
    const roofMat = track(new THREE.MeshStandardMaterial({ color: spec.roofHex, roughness: 0.78 }));

    if (spec.style === 'pavilion') {
      // Octagonal Starlight Gazebo Pavilion
      const base = new THREE.Mesh(track(new THREE.CylinderGeometry(2.15, 2.3, 0.28, 8)), stoneMat);
      base.position.y = 0.14;
      base.receiveShadow = true;
      houseGroup.add(base);

      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2;
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.09, 2.25, 8)), timberMat);
        post.position.set(Math.cos(a) * 1.75, 1.38, Math.sin(a) * 1.75);
        houseGroup.add(post);
        if (p % 2 === 0) {
          const lantern = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 8, 8)), warmGlassMat);
          lantern.position.set(Math.cos(a) * 1.75, 2.25, Math.sin(a) * 1.75);
          houseGroup.add(lantern);
        }
      }

      const gazeboRoof = new THREE.Mesh(track(new THREE.ConeGeometry(2.45, 1.35, 8)), roofMat);
      gazeboRoof.position.y = 3.15;
      const gazeboSnow = new THREE.Mesh(track(new THREE.ConeGeometry(2.25, 0.75, 8)), snowMat);
      gazeboSnow.position.y = 3.45;
      const centerBench = new THREE.Mesh(track(new THREE.CylinderGeometry(0.6, 0.65, 0.55, 8)), timberMat);
      centerBench.position.y = 0.52;
      const miniTree = new THREE.Mesh(track(new THREE.ConeGeometry(0.5, 1.25, 10)), pineMat);
      miniTree.position.y = 1.4;
      const topperStar = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.24, 0)), goldMat);
      topperStar.position.y = 3.98;
      houseGroup.add(gazeboRoof, gazeboSnow, centerBench, miniTree, topperStar);
    } else {
      // Stone foundation plinth
      const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(3.25, 0.26, 2.45)), stoneMat);
      plinth.position.y = 0.13;
      plinth.receiveShadow = true;
      houseGroup.add(plinth);

      // Cottage main body
      const wallH = spec.style === 'lodge' ? 1.85 : 1.65;
      const body = new THREE.Mesh(track(new THREE.BoxGeometry(2.98, wallH, 2.18)), wallMat);
      body.position.y = 0.26 + wallH / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      houseGroup.add(body);

      // Gable & Snow-Covered Roof
      const gable = new THREE.Mesh(gableGeo, darkTimberMat);
      gable.position.y = 0.26 + wallH;
      const roofL = new THREE.Mesh(roofSlopeGeo, roofMat);
      roofL.position.set(-0.84, 0.26 + wallH + 0.59, 0);
      roofL.rotation.z = 0.65;
      const roofR = new THREE.Mesh(roofSlopeGeo, roofMat);
      roofR.position.set(0.84, 0.26 + wallH + 0.59, 0);
      roofR.rotation.z = -0.65;
      const snowL = new THREE.Mesh(snowSlopeGeo, snowMat);
      snowL.position.set(-0.82, 0.26 + wallH + 0.67, 0);
      snowL.rotation.z = 0.65;
      const snowR = new THREE.Mesh(snowSlopeGeo, snowMat);
      snowR.position.set(0.82, 0.26 + wallH + 0.67, 0);
      snowR.rotation.z = -0.65;
      houseGroup.add(gable, roofL, roofR, snowL, snowR);

      // Brick/Stone Chimney + Smoke on cozy heated cottages
      const chimney = new THREE.Mesh(chimneyGeo, spec.style === 'chapel' ? stoneMat : redMat);
      chimney.position.set(0.86, 0.26 + wallH + 0.85, -0.48);
      const chimneyCap = new THREE.Mesh(chimneyCapGeo, snowMat);
      chimneyCap.position.set(0.86, 0.26 + wallH + 1.38, -0.48);
      houseGroup.add(chimney, chimneyCap);

      if (idx % 2 === 0) {
        for (let s = 0; s < 3; s++) {
          const puff = new THREE.Mesh(smokeGeo, smokeMatBase.clone());
          track(puff.material);
          group.add(puff);
          const worldOrigin = new THREE.Vector3(0.86, 0.26 + wallH + 1.52, -0.48)
            .multiplyScalar(spec.scale)
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY)
            .add(new THREE.Vector3(spec.x, gy, spec.z));
          smokePuffs.push({ mesh: puff, origin: worldOrigin, phase: (s / 3 + idx * 0.2) % 1 });
        }
      }

      // Door + Pine Wreath + Red Bow
      const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 1.18, 0.1)), darkTimberMat);
      doorFrame.position.set(-0.55, 0.85, 1.1);
      const door = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 1.08, 0.12)), timberMat);
      door.position.set(-0.55, 0.81, 1.11);
      const wreath = new THREE.Mesh(wreathGeo, pineMat);
      wreath.position.set(-0.55, 1.02, 1.19);
      const bow = new THREE.Mesh(bowGeo, redMat);
      bow.position.set(-0.55, 1.19, 1.21);
      const porchStep = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.14, 0.45)), stoneMat);
      porchStep.position.set(-0.55, 0.07, 1.28);
      houseGroup.add(doorFrame, door, wreath, bow, porchStep);

      // Glowing Mullioned Windows (front + side)
      const winFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.72, 0.08)), darkTimberMat);
      winFrame.position.set(0.62, 1.12, 1.1);
      const winGlass = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.6, 0.1)), warmGlassMat);
      winGlass.position.set(0.62, 1.12, 1.11);
      const winMulV = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.62, 0.12)), darkTimberMat);
      winMulV.position.set(0.62, 1.12, 1.12);
      const winMulH = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.05, 0.12)), darkTimberMat);
      winMulH.position.set(0.62, 1.12, 1.12);
      const sideWin = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.62, 0.74)), warmGlassMat);
      sideWin.position.set(1.5, 1.12, 0);
      const sideWinL = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.62, 0.74)), warmGlassMat);
      sideWinL.position.set(-1.5, 1.12, 0);
      const gableWin = new THREE.Mesh(track(new THREE.CircleGeometry(0.24, 12)), warmGlassMat);
      gableWin.position.set(0, 0.26 + wallH + 0.48, 1.14);
      houseGroup.add(winFrame, winGlass, winMulV, winMulH, sideWin, sideWinL, gableWin);

      // Porch Eave Fairy Bulbs
      for (let b = -3; b <= 3; b++) {
        const bx = b * 0.44;
        const by = 0.26 + wallH + 1.12 - Math.abs(b) * 0.32;
        const bMat = track(
          new THREE.MeshStandardMaterial({
            color: b % 2 === 0 ? 0xffd54f : 0xff5252,
            emissive: b % 2 === 0 ? 0xffb300 : 0xff2a3c,
            emissiveIntensity: 1.9,
          }),
        );
        const bulb = new THREE.Mesh(eaveBulbGeo, bMat);
        bulb.position.set(bx, by, 1.18);
        houseGroup.add(bulb);
        animatedLights.push({ mat: bMat, phase: idx * 0.7 + b * 0.5 });
      }

      // Style-specific signature Christmas props outside the cottage
      if (spec.style === 'chapel') {
        const belfry = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, 1.1, 0.78)), wallMat);
        belfry.position.set(0, 0.26 + wallH + 1.35, -0.35);
        const spire = new THREE.Mesh(track(new THREE.ConeGeometry(0.62, 1.35, 4)), roofMat);
        spire.position.set(0, 0.26 + wallH + 2.55, -0.35);
        spire.rotation.y = Math.PI / 4;
        const bell = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.24, 10)), goldMat);
        bell.position.set(0, 0.26 + wallH + 1.45, -0.15);
        houseGroup.add(belfry, spire, bell);
      } else if (spec.style === 'bakery' || spec.style === 'workshop') {
        const awning = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.08, 0.56)), candyMat);
        awning.position.set(0.62, 1.62, 1.32);
        awning.rotation.x = 0.34;
        const gift = new THREE.Mesh(giftBoxGeo, spec.style === 'bakery' ? redMat : emeraldMat);
        gift.position.set(0.82, 0.22, 1.38);
        const rib = new THREE.Mesh(giftRibGeo, goldMat);
        rib.position.set(0.82, 0.22, 1.38);
        houseGroup.add(awning, gift, rib);
      } else if (spec.style === 'postoffice') {
        const post = new THREE.Mesh(track(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8)), ironMat);
        post.position.set(-1.18, 0.4, 1.38);
        const box = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.34, 0.24)), redMat);
        box.position.set(-1.18, 0.85, 1.38);
        houseGroup.add(post, box);
      } else if (spec.style === 'conservatory') {
        const glassBay = new THREE.Mesh(track(new THREE.CylinderGeometry(0.56, 0.56, 1.35, 8)), warmGlassMat);
        glassBay.position.set(0.65, 0.94, 1.15);
        const bayCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.64, 0.45, 8)), snowMat);
        bayCap.position.set(0.65, 1.84, 1.15);
        houseGroup.add(glassBay, bayCap);
      } else {
        const outdoorTree = new THREE.Mesh(track(new THREE.ConeGeometry(0.36, 0.95, 10)), pineMat);
        outdoorTree.position.set(1.15, 0.62, 1.34);
        const pot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.14, 0.24, 10)), redMat);
        pot.position.set(1.15, 0.14, 1.34);
        houseGroup.add(outdoorTree, pot);
      }
    }

    // Floating Golden Greeting-Star Beacon + Warm Glow Halo above every scattered cottage
    const baseBeaconY = spec.style === 'chapel' ? 5.65 : spec.style === 'pavilion' ? 4.65 : 4.05;
    const beaconMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffe066,
        emissive: 0xffb703,
        emissiveIntensity: 2.5,
        metalness: 0.4,
        roughness: 0.2,
      }),
    );
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.scale.setScalar(1.35);
    beacon.position.set(0, baseBeaconY, 0);

    const beaconHalo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: textures.glowSpriteMap,
          color: 0xffd770,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    beaconHalo.scale.set(1.6, 1.6, 1);
    beacon.add(beaconHalo);
    houseGroup.add(beacon);

    // Compute world porch & ideal camera overlook coordinates
    const porchLocal = new THREE.Vector3(0, 0.9, 2.35).multiplyScalar(spec.scale);
    porchLocal.applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY);
    const porchWorld = new THREE.Vector3(spec.x + porchLocal.x, gy + 0.9, spec.z + porchLocal.z);

    const camLocal = new THREE.Vector3(0, 2.95, 7.6).multiplyScalar(spec.scale);
    camLocal.applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY);
    const camWorld = new THREE.Vector3(spec.x + camLocal.x, gy + 2.95, spec.z + camLocal.z);

    group.add(houseGroup);
    interactiveHouses.push({
      info: {
        id: spec.id,
        name: spec.name,
        subtitle: spec.subtitle,
        sceneTheme: 'village',
        wishes: spec.wishes,
        porchX: porchWorld.x,
        porchY: porchWorld.y,
        porchZ: porchWorld.z,
        camX: camWorld.x,
        camY: camWorld.y,
        camZ: camWorld.z,
      },
      group: houseGroup,
      beacon,
      beaconMat,
      baseBeaconY,
    });
  });

  // Warm Golden Village Neighborhood Lights illuminating cottages & snow paths across the valley
  const villageLights: Array<[number, number, number]> = [
    [-11.5, 4.2, -9.5],
    [11.5, 4.2, -9.5],
    [-15.0, 4.2, 1.5],
    [15.0, 4.2, 1.5],
    [0.0, 4.5, -14.5],
    [0.0, 4.2, 10.5],
  ];
  villageLights.forEach(([lx, ly, lz]) => {
    const vLight = new THREE.PointLight(0xffb85c, 2.8, 22, 1.15);
    vLight.position.set(lx, ly, lz);
    group.add(vLight);
  });

  // 2. Winding Cobblestone & Stepping-Stone Footpaths Radiating to Every Cottage + Streetlamps
  VILLAGE_HOUSE_SPECS.forEach((spec, idx) => {
    const start = new THREE.Vector2(0, 0);
    const end = new THREE.Vector2(spec.x * 0.84, spec.z * 0.84);
    const dist = start.distanceTo(end);
    const steps = Math.max(4, Math.floor(dist / 1.45));

    for (let s = 2; s < steps; s++) {
      const t = s / steps;
      const wobble = Math.sin(t * Math.PI * 2 + idx) * 0.45;
      const dirX = end.x / dist;
      const dirZ = end.y / dist;
      const sx = dirX * dist * t - dirZ * wobble;
      const sz = dirZ * dist * t + dirX * wobble;
      const sy = groundHeightAt(sx, sz);

      const stone = new THREE.Mesh(stepStoneGeo, pathMat);
      stone.position.set(sx, sy + 0.02, sz);
      stone.rotation.y = idx + s * 0.4;
      stone.scale.set(0.85 + (s % 2) * 0.18, 1, 0.72 + (s % 3) * 0.14);
      stone.receiveShadow = true;
      group.add(stone);

      // Warm Glowing Christmas Streetlamp along every alternate path midpoint
      if (s === Math.floor(steps * 0.55)) {
        const lx = sx - dirZ * 0.95;
        const lz = sz + dirX * 0.95;
        const ly = groundHeightAt(lx, lz);
        const lamp = new THREE.Group();
        lamp.position.set(lx, ly, lz);
        const post = new THREE.Mesh(lampPostGeo, ironMat);
        post.position.y = 1.18;
        const head = new THREE.Mesh(lampHeadGeo, warmGlassMat);
        head.position.y = 2.42;
        const cap = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.18, 6)), ironMat);
        cap.position.y = 2.64;
        const wreath = new THREE.Mesh(track(new THREE.TorusGeometry(0.12, 0.036, 6, 12)), pineMat);
        wreath.position.y = 1.85;
        lamp.add(post, head, cap, wreath);
        group.add(lamp);
      }
    }
  });

  // 3. Scattered Pine Clusters & Mini Snowmen Between Cottages so the Vast Village Never Feels Empty
  const clusterSpots: Array<[number, number, number]> = [
    [-11.8, -8.2, 1.05],
    [11.4, -8.6, 1.12],
    [-4.2, -13.6, 0.95],
    [4.6, -13.4, 1.0],
    [-11.6, 7.2, 1.08],
    [12.2, 7.6, 0.98],
    [-17.2, 8.8, 1.15],
    [17.8, 8.4, 1.1],
    [0.2, 14.5, 1.02],
    [-4.4, 16.5, 1.12],
    [5.2, 16.2, 1.05],
    [-19.2, -11.2, 1.2],
    [19.4, -10.8, 1.18],
  ];
  const villagePineConeA = track(new THREE.ConeGeometry(0.92, 2.2, 9));
  const villagePineConeB = track(new THREE.ConeGeometry(0.7, 1.7, 9));
  const villagePineSnow = track(new THREE.ConeGeometry(0.45, 0.85, 9));

  clusterSpots.forEach(([px, pz, sc], ci) => {
    const py = groundHeightAt(px, pz);
    const tree = new THREE.Group();
    tree.position.set(px, py, pz);
    tree.scale.setScalar(sc);
    const t1 = new THREE.Mesh(villagePineConeA, pineMat);
    t1.position.y = 1.25;
    t1.castShadow = true;
    const t2 = new THREE.Mesh(villagePineConeB, pineMat);
    t2.position.y = 2.25;
    const cap = new THREE.Mesh(villagePineSnow, snowMat);
    cap.position.y = 2.9;
    const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.7, 8)), timberMat);
    trunk.position.y = 0.35;
    tree.add(trunk, t1, t2, cap);
    group.add(tree);

    if (ci % 3 === 0) {
      const sm = new THREE.Group();
      const sx = px + 1.45;
      const sz = pz + 1.1;
      sm.position.set(sx, groundHeightAt(sx, sz), sz);
      const b1 = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 10, 10)), snowMat);
      b1.position.y = 0.28;
      const b2 = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 10, 10)), snowMat);
      b2.position.y = 0.68;
      const b3 = new THREE.Mesh(track(new THREE.SphereGeometry(0.16, 10, 10)), snowMat);
      b3.position.y = 0.98;
      const scarf = new THREE.Mesh(track(new THREE.TorusGeometry(0.16, 0.045, 6, 12)), ci % 2 === 0 ? redMat : emeraldMat);
      scarf.position.y = 0.82;
      scarf.rotation.x = Math.PI / 2;
      const nose = new THREE.Mesh(track(new THREE.ConeGeometry(0.03, 0.12, 6)), carrotMat);
      nose.position.set(0, 0.98, 0.18);
      nose.rotation.x = Math.PI / 2;
      sm.add(b1, b2, b3, scarf, nose);
      group.add(sm);
    }
  });

  function setVisitedIds(visitedIds: Set<string>): void {
    for (let i = 0; i < interactiveHouses.length; i++) {
      const h = interactiveHouses[i];
      if (visitedIds.has(h.info.id)) {
        h.beaconMat.color.setHex(0x6ee7b7);
        h.beaconMat.emissive.setHex(0x10b981);
        h.beaconMat.emissiveIntensity = 1.65;
      } else {
        h.beaconMat.color.setHex(0xffe066);
        h.beaconMat.emissive.setHex(0xffb703);
        h.beaconMat.emissiveIntensity = 2.35;
      }
    }
  }

  function update(elapsedSec: number, animateMotion: boolean): void {
    if (!animateMotion) return;

    for (let i = 0; i < interactiveHouses.length; i++) {
      const h = interactiveHouses[i];
      h.beacon.rotation.y = elapsedSec * 1.4 + i * 0.6;
      h.beacon.position.y = h.baseBeaconY + Math.sin(elapsedSec * 2.4 + i) * 0.14;
    }

    for (let i = 0; i < animatedLights.length; i++) {
      const node = animatedLights[i];
      node.mat.emissiveIntensity = 1.45 + Math.sin(elapsedSec * 4.2 + node.phase) * 0.65;
    }

    for (let i = 0; i < smokePuffs.length; i++) {
      const sp = smokePuffs[i];
      const life = (elapsedSec * 0.2 + sp.phase) % 1;
      sp.mesh.position.set(
        sp.origin.x + Math.sin(life * 4 + elapsedSec * 0.5) * 0.16,
        sp.origin.y + life * 1.85,
        sp.origin.z + Math.cos(life * 3) * 0.1,
      );
      sp.mesh.scale.setScalar(0.6 + life * 1.25);
      (sp.mesh.material as THREE.MeshStandardMaterial).opacity = Math.sin(life * Math.PI) * 0.42;
    }
  }

  return {
    group,
    interactiveHouses,
    update,
    setVisitedIds,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
