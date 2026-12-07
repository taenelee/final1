'use strict';

// Figma reverse storyboard. Each layer lists role, file, x, y, width, height, rotation, opacity and optional crop.
const reverseStoryboard = [
  [
    [
      ["background", "reverse-03099.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "art-115.png", 89, 558, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-03099.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-fade7.webp", 1468, 558, 962, 1602, 0, 1],
      ["single-man", "art-95.png", 2193, 450, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-03099.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-e41db.webp", 1486, 451, 926, 1543, 0, 1],
      ["single-man", "art-104.png", 2192, 451, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-03099.webp", 0, 0, 3840, 2160, 0, 1],
      ["158", "reverse-d2c4c.webp", 1038, 97, 1004, 1674, 0, 1],
      ["heroine", "reverse-e41db.webp", 1486, 451, 926, 1543, 0, 1],
      ["single-man", "art-104.png", 2192, 451, 926, 1543, 0, 1],
    ],
  ],
  [
    [
      ["background", "reverse-d17e4.webp", 0, 0, 3840, 2160, 0, 1],
      ["phone", "reverse-dba77.webp", 1137, -61, 1370, 2282, 0, 1],
      ["heroine", "reverse-66783.webp", 985, 619, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-f0f48.webp", 0, 0, 3840, 2160, 0, 1],
      ["phone", "reverse-dba77.webp", 1137, -61, 1370, 2282, 0, 1],
      ["heroine", "reverse-66783.webp", 985, 619, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-fd6ca.webp", 0, 0, 3840, 2160, 0, 1],
      ["phone", "reverse-dba77.webp", 1137, -61, 1370, 2282, 0, 1],
      ["heroine", "reverse-66783.webp", 985, 619, 962, 1602, 0, 1],
    ],
    [
      ["163", "reverse-54457.webp", 2801, 200, 1124, 1873, 0, 1],
      ["background", "reverse-fd6ca.webp", -1489, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-66783.webp", 985, 619, 962, 1602, 0, 1],
      ["phone", "reverse-dba77.webp", -352, -61, 1370, 2282, 0, 1],
      ["single-man", "art-111.png", 2293, 530, 926, 1543, 0, 1],
    ],
  ],
  [
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["171", "reverse-21dac.webp", -54, -21, 1415, 1415, 0, 1],
      ["heroine", "reverse-5a86f.webp", 568, 593, 962, 1602, 0, 1],
      ["168", "reverse-31079.webp", 1359, 981, 252, 238, 0, 1, [0.21, 0.119, 0.759167, 0.295]],
      ["169", "reverse-e0ee3.webp", 1156, 871, 270, 254, 0, 1, [0.225, 0.127, 0.59, 0.24]],
      ["166", "reverse-e3c59.webp", 1181, 1165, 383, 349, 0, 1, [0.319167, 0.1745, 0.610833, 0.387]],
      ["167", "reverse-a929d.webp", 1377.74, 622, 383, 291, -31.2, 1, [0.319167, 0.1455, 0.610833, 0.3155]],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["171", "reverse-21dac.webp", -54, -21, 1415, 1415, 0, 1],
      ["heroine", "reverse-5a86f.webp", 1138, 593, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 1019, 394, 1200, 2000, 0, 1],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["171", "reverse-21dac.webp", -54, -21, 1415, 1415, 0, 1],
      ["heroine", "reverse-5a86f.webp", 568, 593, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 1310, 926, 1200, 2000, 0, 1],
    ],
  ],
  [
    [
      ["background", "reverse-3146f.webp", 0, 0, 3840, 2160, 0, 1],
      ["179", "reverse-35801.webp", -53, -61, 1076, 1076, 0, 1],
      ["137", "art-137.png", -53, -61, 1076, 1076, 0, 1],
      ["heroine", "reverse-e41db.webp", 1329, 617, 926, 1543, 0, 1],
      ["single-man", "art-139.png", 3196, 617, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-3146f.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-e41db.webp", 1329, 617, 926, 1543, 0, 1],
      ["single-man", "art-140.png", 1937, 617, 926, 1543, 0, 1],
      ["179", "reverse-35801.webp", -53, -61, 1076, 1076, 0, 1],
      ["137", "art-137.png", 865.42, -181.91, 1076, 1076, -75.0, 1],
    ],
    [
      ["background", "reverse-3146f.webp", 0, 0, 3840, 2160, 0, 1],
      ["single-man", "art-138.png", 1668, 617, 926, 1543, 0, 1],
      ["heroine", "reverse-e41db.webp", 1329, 617, 926, 1543, 0, 1],
      ["179", "reverse-35801.webp", -53, -61, 1076, 1076, 0, 1],
      ["137", "art-137.png", 1143.91, 857.42, 1076, 1076, -165.0, 1],
    ],
  ],
  [
    [
      ["background", "reverse-5a038.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "art-115.png", 308, 484, 962, 1602, 0, 1],
      ["single-man", "art-138.png", 2385, -318, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-5a038.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-078ae.webp", 680, 591, 962, 1602, 0, 1],
      ["single-man", "art-139.png", 2265, -106, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-5a038.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "art-115.png", 1022, 446, 962, 1602, 0, 1],
      ["single-man", "art-140.png", 2160, 120, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-5a038.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-88d52.webp", 1312, 241, 962, 1602, 0, 1],
      ["single-man", "art-139.png", 1920, 74, 926, 1543, 0, 1],
    ],
    [
      ["background", "reverse-5a038.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-fade7.webp", 1439, 133, 962, 1602, 0, 1],
      ["single-man", "art-138.png", 1767, 39, 926, 1543, 0, 1],
    ],
  ],
  [
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "art-115.png", 21, 593, 962, 1602, 0, 1],
      ["175", "reverse-0e44f.webp", 21, 593, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 158, 593, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-88d52.webp", 938, 593, 962, 1602, 0, 1],
      ["175", "reverse-0e44f.webp", 938, 593, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 1075, 593, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "art-115.png", 938, 593, 962, 1602, 0, 1],
      ["175", "reverse-0e44f.webp", 938, 593, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 1075, 593, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-fade7.webp", 1594, 593, 962, 1602, 0, 1],
      ["175", "reverse-0e44f.webp", 3075, 922, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 2351, 1136, 962, 1602, 0, 1],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-9b7e1.webp", 1594, 593, 962, 1602, 0, 1],
      ["175", "reverse-0e44f.webp", 3075, 922, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 2351, 1136, 962, 1602, 0, 1],
      ["152", "art-152.png", 2426, 1080, 242, 468, 0, 1, [0.201667, 0.234, 0.798333, 0.358]],
    ],
    [
      ["background", "reverse-91ca8.webp", 0, 0, 3840, 2160, 0, 1],
      ["heroine", "reverse-64145.webp", 1594, 593, 962, 1602, 0, 1],
      ["175", "reverse-0e44f.webp", 3075, 922, 962, 1602, 0, 1],
      ["gift", "reverse-3bde1.webp", 2351, 1136, 962, 1602, 0, 1],
      ["152", "art-152.png", 2426, 1080, 242, 468, 0, 1, [0.201667, 0.234, 0.798333, 0.358]],
    ],
  ],
];
