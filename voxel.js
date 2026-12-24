/*!
 * SS — 紧凑的 sprite stacking 渲染引擎（浏览器端，零依赖，经典脚本，暴露全局 SS）
 *
 * 叠层循环（每层旋转 → 按俯仰压扁 → 上抬）、3~4 段色阶光照、投影阴影、发光遮罩、
 * 整体一次描边、共享深度缓冲的贴花，都参考了 danielwh2/sprite-stacking (MIT) 的
 * SKILL.md / references/engines.md / viewer.html；这里用「每层一个平面 + 逆映射」实现，
 * 因此任意铰接部件（开盖、摇手、风车叶片）也能和主体共用同一个深度缓冲。
 */
(function (global) {
  'use strict';

  var PI = Math.PI, TAU = PI * 2, DEG = PI / 180;
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var easeOut = function (t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  var easeBack = function (t) { t = clamp(t, 0, 1); var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  function hash3(x, y, z) {
    var h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(z | 0, 1440662683);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function hash2(x, y) { return hash3(x, y, 7); }

  // ---------- 颜色 ----------
  var _cc = [0, 0, 0];
  function rgb(c) {
    if (typeof c === 'number') { _cc[0] = (c >> 16) & 255; _cc[1] = (c >> 8) & 255; _cc[2] = c & 255; return _cc; }
    if (typeof c === 'string') return rgb(parseInt(c.replace('#', ''), 16));
    return c;
  }
  function mix(a, b, t) {
    var A = rgb(a), ar = A[0], ag = A[1], ab = A[2], B = rgb(b);
    return [Math.round(lerp(ar, B[0], t)), Math.round(lerp(ag, B[1], t)), Math.round(lerp(ab, B[2], t))];
  }
  function mul(c, f) { var A = rgb(c); return [clamp(A[0] * f, 0, 255) | 0, clamp(A[1] * f, 0, 255) | 0, clamp(A[2] * f, 0, 255) | 0]; }
  function pack(r, g, b) { return (0xff000000 | (clamp(b, 0, 255) << 16) | (clamp(g, 0, 255) << 8) | clamp(r, 0, 255)) >>> 0; }
  function packC(c) { var A = rgb(c); return pack(A[0], A[1], A[2]); }
  // 4x4 Bayer
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  /* 深度比较的容差。
   * 两个节点的体素恰好落在同一世界位置时（肩甲贴着躯干、腿贴着身体）深度完全相等，而深度缓冲是 float32，
   * 谁赢取决于绝对深度值——镜头一动，接缝处就有几个像素换色（闪一下）。加上这个容差后，
   * 深度相差不到 0.0002 的后来者一律让给先画的，结果与镜头位置无关。 */
  var Z_EPS = 2e-4;

  // 常用调色板（像素画风格的色阶）
  var P = {
    ink: 0x1a1c2c, night: 0x0f1222, white: 0xf4f4f4, cream: 0xf2e8cf, bone: 0xd9cdb4,
    red: 0xc8323c, redD: 0x8f1f2f, redL: 0xe8615a, orange: 0xe8872a, amber: 0xf2b63c, yellow: 0xf7d95a,
    gold: 0xe9b23a, goldD: 0xb47a22, goldL: 0xfbe38a,
    lime: 0xa6d94a, green: 0x4fa83a, greenD: 0x2b6a3a, pine: 0x1f4a3a, teal: 0x2f9a8a, mint: 0x8fe0c0,
    sky: 0x6ec5e8, blue: 0x3a7fd0, blueD: 0x264f9a, navy: 0x1b2a5c, purple: 0x7a4bb5, violet: 0xb07ad8,
    pink: 0xf08fb0, rose: 0xd85a7c, blush: 0xf7b7b0,
    brown: 0x8a5a34, brownD: 0x5a3a26, wood: 0xb07a48, woodL: 0xd6a56a, tan: 0xd9b27c,
    stone: 0x8c93a3, stoneD: 0x5c6373, stoneL: 0xc2c8d4, slate: 0x3c4252, steel: 0x7f8aa3, silver: 0xc9d2e0,
    asphalt: 0x2c2f3a, skin: 0xf0c09a, skinD: 0xc98f6a
  };

  // ---------- 体素体积 ----------
  function Vol(w, h, n) {
    this.w = w; this.h = h; this.n = n;
    this.area = w * h; this.total = this.area * n;
    this.occ = new Uint8Array(this.total);
    this.rgb = new Uint8Array(this.total * 3);
    this.emis = new Uint8Array(this.total);
    this.nx = null; this.ny = null; this.nz = null; this.ao = null;
    this.bounds = null; this.snow = null; this.seeds = [];
    this.dirty = true;
  }
  Vol.prototype.inb = function (x, y, z) { return x >= 0 && y >= 0 && z >= 0 && x < this.w && y < this.h && z < this.n; };
  Vol.prototype.i = function (x, y, z) { return (z * this.h + y) * this.w + x; };
  Vol.prototype.has = function (x, y, z) { return this.inb(x, y, z) && this.occ[(z * this.h + y) * this.w + x] === 1; };
  Vol.prototype.set = function (x, y, z, c, em) {
    if (!this.inb(x, y, z)) return this;
    var i = (z * this.h + y) * this.w + x;
    if (c === 0 || c === null || c === undefined) { if (this.occ[i]) { this.occ[i] = 0; this.dirty = true; } return this; }
    if (c.em !== undefined) em = c.em;   // 颜色函数可以返回带 .em 的 [r,g,b] 数组来标记发光
    var k = rgb(c);
    this.occ[i] = 1; this.rgb[i * 3] = k[0]; this.rgb[i * 3 + 1] = k[1]; this.rgb[i * 3 + 2] = k[2];
    this.emis[i] = typeof em === 'function' ? (em(x, y, z) ? 1 : 0) : (em ? 1 : 0);
    this.dirty = true;
    return this;
  };
  Vol.prototype.del = function (x, y, z) { return this.set(x, y, z, 0); };
  Vol.prototype.col = function (x, y, z) { var i = this.i(x, y, z) * 3; return [this.rgb[i], this.rgb[i + 1], this.rgb[i + 2]]; };
  Vol.prototype.count = function () { var c = 0; for (var i = 0; i < this.total; i++) c += this.occ[i]; return c; };
  Vol.prototype.each = function (fn) {
    for (var z = 0; z < this.n; z++) for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
      var i = (z * this.h + y) * this.w + x;
      if (this.occ[i]) fn(x, y, z, i);
    }
    return this;
  };
  function _range(a, b, lo, hi) { a = Math.max(lo, Math.floor(a)); b = Math.min(hi, Math.ceil(b)); return [a, b]; }
  // 盒：整数闭区间；c 可以是颜色或 (x,y,z)=>颜色|0
  Vol.prototype.box = function (x0, y0, z0, x1, y1, z1, c, em) {
    var X = _range(x0, x1, 0, this.w - 1), Y = _range(y0, y1, 0, this.h - 1), Z = _range(z0, z1, 0, this.n - 1);
    var isF = typeof c === 'function';
    for (var z = Z[0]; z <= Z[1]; z++) for (var y = Y[0]; y <= Y[1]; y++) for (var x = X[0]; x <= X[1]; x++) {
      var col = isF ? c(x, y, z) : c;
      if (col) this.set(x, y, z, col, em);
    }
    return this;
  };
  // 椭球：中心/半径为体素坐标（浮点）
  Vol.prototype.ellipsoid = function (cx, cy, cz, rx, ry, rz, c, em) {
    var X = _range(cx - rx, cx + rx, 0, this.w - 1), Y = _range(cy - ry, cy + ry, 0, this.h - 1), Z = _range(cz - rz, cz + rz, 0, this.n - 1);
    var isF = typeof c === 'function';
    for (var z = Z[0]; z <= Z[1]; z++) for (var y = Y[0]; y <= Y[1]; y++) for (var x = X[0]; x <= X[1]; x++) {
      var dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry, dz = (z + 0.5 - cz) / rz;
      if (dx * dx + dy * dy + dz * dz > 1) continue;
      var col = isF ? c(x, y, z) : c;
      if (col) this.set(x, y, z, col, em);
    }
    return this;
  };
  // 竖直圆台：z0..z1（闭区间），半径 r0→r1
  Vol.prototype.cyl = function (cx, cy, z0, z1, r0, r1, c, em) {
    if (r1 === undefined || r1 === null) r1 = r0;
    var R = Math.max(r0, r1);
    var X = _range(cx - R, cx + R, 0, this.w - 1), Y = _range(cy - R, cy + R, 0, this.h - 1), Z = _range(z0, z1, 0, this.n - 1);
    var isF = typeof c === 'function';
    for (var z = Z[0]; z <= Z[1]; z++) {
      var t = Z[1] > Z[0] ? (z - Z[0]) / (Z[1] - Z[0]) : 0, r = lerp(r0, r1, t);
      for (var y = Y[0]; y <= Y[1]; y++) for (var x = X[0]; x <= X[1]; x++) {
        if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) > r) continue;
        var col = isF ? c(x, y, z) : c;
        if (col) this.set(x, y, z, col, em);
      }
    }
    return this;
  };
  // 沿任意轴的圆柱：axis 0=x 1=y 2=z；(c1,c2) 是另外两个轴上的圆心
  Vol.prototype.rod = function (axis, a0, a1, c1, c2, r, c, em) {
    var isF = typeof c === 'function';
    var A = axis === 0 ? [0, this.w - 1] : axis === 1 ? [0, this.h - 1] : [0, this.n - 1];
    var B = axis === 0 ? [0, this.h - 1] : axis === 1 ? [0, this.w - 1] : [0, this.w - 1];
    var C = axis === 2 ? [0, this.h - 1] : [0, this.n - 1];
    var a = _range(a0, a1, A[0], A[1]);
    var p = [0, 0, 0];
    for (var i = a[0]; i <= a[1]; i++) {
      var bb = _range(c1 - r, c1 + r, B[0], B[1]), cc = _range(c2 - r, c2 + r, C[0], C[1]);
      for (var j = bb[0]; j <= bb[1]; j++) for (var k = cc[0]; k <= cc[1]; k++) {
        if (Math.hypot(j + 0.5 - c1, k + 0.5 - c2) > r) continue;
        if (axis === 0) { p[0] = i; p[1] = j; p[2] = k; } else if (axis === 1) { p[0] = j; p[1] = i; p[2] = k; } else { p[0] = j; p[1] = k; p[2] = i; }
        var col = isF ? c(p[0], p[1], p[2]) : c;
        if (col) this.set(p[0], p[1], p[2], col, em);
      }
    }
    return this;
  };
  // 任意填充：fn(x,y,z)=>颜色|0
  Vol.prototype.fill = function (x0, y0, z0, x1, y1, z1, fn) {
    var X = _range(x0, x1, 0, this.w - 1), Y = _range(y0, y1, 0, this.h - 1), Z = _range(z0, z1, 0, this.n - 1);
    for (var z = Z[0]; z <= Z[1]; z++) for (var y = Y[0]; y <= Y[1]; y++) for (var x = X[0]; x <= X[1]; x++) {
      var col = fn(x, y, z);
      if (col) this.set(x, y, z, col, col.em);
    }
    return this;
  };
  // 只给已有体素重新上色：fn(x,y,z,旧色)=>新色|undefined
  Vol.prototype.paint = function (fn) {
    var self = this;
    this.each(function (x, y, z, i) {
      var old = [self.rgb[i * 3], self.rgb[i * 3 + 1], self.rgb[i * 3 + 2]];
      var c = fn(x, y, z, old, i);
      if (c === undefined || c === null) return;
      if (c === 0) { self.occ[i] = 0; self.dirty = true; return; }
      var k = rgb(c);
      self.rgb[i * 3] = k[0]; self.rgb[i * 3 + 1] = k[1]; self.rgb[i * 3 + 2] = k[2];
      if (c.em !== undefined) self.emis[i] = c.em ? 1 : 0;
    });
    return this;
  };
  // 挖掉：fn(x,y,z)=>true 删除
  Vol.prototype.carve = function (fn) {
    var self = this;
    this.each(function (x, y, z, i) { if (fn(x, y, z, i)) { self.occ[i] = 0; self.dirty = true; } });
    return this;
  };
  // 左右镜像（把 x 侧复制到 w-1-x）
  Vol.prototype.mirrorX = function () {
    var w = this.w;
    for (var z = 0; z < this.n; z++) for (var y = 0; y < this.h; y++) for (var x = 0; x < w; x++) {
      var a = (z * this.h + y) * w + x, b = (z * this.h + y) * w + (w - 1 - x);
      if (x < w - 1 - x && this.occ[a]) {
        this.occ[b] = 1; this.rgb[b * 3] = this.rgb[a * 3]; this.rgb[b * 3 + 1] = this.rgb[a * 3 + 1]; this.rgb[b * 3 + 2] = this.rgb[a * 3 + 2];
        this.emis[b] = this.emis[a];
      }
    }
    this.dirty = true;
    return this;
  };
  Vol.prototype.clone = function () {
    var v = new Vol(this.w, this.h, this.n);
    v.occ.set(this.occ); v.rgb.set(this.rgb); v.emis.set(this.emis);
    return v;
  };
  // 法线（占用率梯度）、环境遮蔽、每层包围盒、积雪权重、发光种子
  // 邻居查询直接按下标读数组（内部区域不做边界检查）；结果与逐个带边界检查的写法完全一致。
  Vol.prototype.finalize = function () {
    var w = this.w, h = this.h, n = this.n, occ = this.occ, rgbA = this.rgb, emis = this.emis, area = this.area;
    var total = this.total;
    var nx = this.nx || new Float32Array(total), ny = this.ny || new Float32Array(total), nz = this.nz || new Float32Array(total);
    var ao = this.ao || new Float32Array(total), snow = this.snow || new Uint8Array(total);
    this.nx = nx; this.ny = ny; this.nz = nz; this.ao = ao; this.snow = snow;
    snow.fill(0);
    var bounds = this.bounds = new Array(n), seeds = [];
    var w1 = w - 1, h1 = h - 1, n1 = n - 1;
    for (var z = 0; z < n; z++) {
      var minX = w, maxX = -1, minY = h, maxY = -1;
      var zIn = z > 0 && z < n1;
      for (var y = 0; y < h; y++) {
        var yIn = zIn && y > 0 && y < h1, row = (z * h + y) * w;
        for (var x = 0; x < w; x++) {
          var i = row + x;
          if (!occ[i]) continue;
          if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
          var xm, xp, ym, yp, zm, zp, a, b, c, d, e, f, g, k, l, m, q;
          if (yIn && x > 0 && x < w1) {
            xm = occ[i - 1]; xp = occ[i + 1]; ym = occ[i - w]; yp = occ[i + w]; zm = occ[i - area]; zp = occ[i + area];
            a = occ[i - w - 1]; b = occ[i - w + 1]; c = occ[i + w - 1]; d = occ[i + w + 1];                       // 同层四个斜角
            e = occ[i + area - 1]; f = occ[i + area + 1]; g = occ[i + area - w]; q = occ[i + area + w];           // 上层
            k = occ[i - area - 1]; l = occ[i - area + 1]; m = occ[i - area - w];                                 // 下层（q 复用为下层 +y）
          } else {
            xm = x > 0 ? occ[i - 1] : 0; xp = x < w1 ? occ[i + 1] : 0; ym = y > 0 ? occ[i - w] : 0; yp = y < h1 ? occ[i + w] : 0;
            zm = z > 0 ? occ[i - area] : 0; zp = z < n1 ? occ[i + area] : 0;
            a = y > 0 && x > 0 ? occ[i - w - 1] : 0; b = y > 0 && x < w1 ? occ[i - w + 1] : 0; c = y < h1 && x > 0 ? occ[i + w - 1] : 0; d = y < h1 && x < w1 ? occ[i + w + 1] : 0;
            e = z < n1 && x > 0 ? occ[i + area - 1] : 0; f = z < n1 && x < w1 ? occ[i + area + 1] : 0; g = z < n1 && y > 0 ? occ[i + area - w] : 0;
            k = z > 0 && x > 0 ? occ[i - area - 1] : 0; l = z > 0 && x < w1 ? occ[i - area + 1] : 0; m = z > 0 && y > 0 ? occ[i - area - w] : 0;
            q = z < n1 && y < h1 ? occ[i + area + w] : 0;
          }
          var q2 = z > 0 && y < h1 ? occ[i - area + w] : 0;                                                       // 下层 +y
          var gx = (xm - xp) * 2 + (a - b) + (c - d) + (e - f) + (k - l);
          var gy = (ym - yp) * 2 + (a - c) + (b - d) + (m - g) + (q2 - q);
          var gz = (zm - zp) * 2 + (k - e) + (l - f) + (m - g) + (q2 - q);
          var len = Math.sqrt(gx * gx + gy * gy + gz * gz);
          if (len > 1e-4) { nx[i] = gx / len; ny[i] = gy / len; nz[i] = gz / len; } else { nx[i] = 0; ny[i] = 0; nz[i] = 1; }
          ao[i] = 1 - (zp + g + q + e + f) * 0.05;
          if (!emis[i] && nz[i] > 0.42 && !zp) snow[i] = 1 + ((x * 7 + y * 13 + z * 3) & 3);
          if (emis[i]) seeds.push({ x: x + 0.5 - w / 2, y: y + 0.5 - h / 2, z: z + 0.5, r: rgbA[i * 3], g: rgbA[i * 3 + 1], b: rgbA[i * 3 + 2] });
        }
      }
      bounds[z] = maxX >= minX ? { minX: minX, maxX: maxX, minY: minY, maxY: maxY, empty: false } : { minX: 0, maxX: 0, minY: 0, maxY: 0, empty: true };
    }
    this.seeds = seeds;
    this.dirty = false;
    return this;
  };
  // 切片带：地面层在左，屋顶层在右（与参考仓库的 slices.png 同格式）
  Vol.prototype.stripCanvas = function () {
    var c = document.createElement('canvas');
    c.width = this.w * this.n; c.height = this.h;
    var g = c.getContext('2d'), img = g.createImageData(c.width, c.height), d32 = new Uint32Array(img.data.buffer);
    for (var z = 0; z < this.n; z++) for (var y = 0; y < this.h; y++) for (var x = 0; x < this.w; x++) {
      var i = (z * this.h + y) * this.w + x;
      if (!this.occ[i]) continue;
      d32[y * c.width + z * this.w + x] = 0xff000000 | (this.rgb[i * 3 + 2] << 16) | (this.rgb[i * 3 + 1] << 8) | this.rgb[i * 3];
    }
    g.putImageData(img, 0, 0);
    return c;
  };
  // 正交视图：'top'（正面朝下）| 'side'（正面朝左）| 'front' | 'back'
  Vol.prototype.viewCanvas = function (name, outline) {
    var w = this.w, h = this.h, n = this.n;
    var cw = name === 'top' ? w : name === 'side' ? h : w;
    var ch = name === 'top' ? h : n;
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    var g = c.getContext('2d'), img = g.createImageData(cw, ch), d32 = new Uint32Array(img.data.buffer);
    var a = new Uint8Array(cw * ch);
    var self = this;
    this.each(function (x, y, z, i) {
      var px, py;
      if (name === 'top') { px = x; py = h - 1 - y; }
      else if (name === 'side') { px = y; py = n - 1 - z; }
      else if (name === 'front') { px = x; py = n - 1 - z; }
      else { px = w - 1 - x; py = n - 1 - z; }
      a[py * cw + px] = 1;
      d32[py * cw + px] = 0xff000000 | (self.rgb[i * 3 + 2] << 16) | (self.rgb[i * 3 + 1] << 8) | self.rgb[i * 3];
    });
    if (outline) {
      var ol = 0xff000000 | (0x1a << 16) | (0x1c << 8) | 0x18;
      for (var yy = 0; yy < ch; yy++) for (var xx = 0; xx < cw; xx++) {
        var p = yy * cw + xx;
        if (a[p]) continue;
        if ((xx > 0 && a[p - 1]) || (xx < cw - 1 && a[p + 1]) || (yy > 0 && a[p - cw]) || (yy < ch - 1 && a[p + cw])) d32[p] = ol;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  };

  // ---------- 场景节点（可铰接部件） ----------
  function Node(vol, o) {
    o = o || {};
    this.vol = vol || null;
    this.R = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    this.T = [0, 0, 0];
    this.Rw = this.R; this.Tw = this.T;
    this.parent = null; this.children = [];
    this.visible = true;
    this.dx = null; this.dy = null;     // 每层局部偏移（摇曳）
    this.scan = 1;                      // 0..1 该节点显示的切片比例
    this.sx = 1; this.sz = 1;           // 水平 / 竖直缩放（烟团膨胀、挤压拉伸用；1 = 原始像素网格）
    this.tint = null;                   // [r,g,b] 乘色
    this.snow = 0;                      // 0..1 积雪
    this.noShadow = !!o.noShadow;
    this.pools = o.pools || 0;          // 自动地面光斑数量（来自发光体素）
    this.poolR = o.poolR || 9;
    this.id = 0;
  }
  Node.prototype.at = function (x, y, z) { this.T[0] = x; this.T[1] = y; this.T[2] = z; return this; };
  // R = Rz(yaw)·Rx(pitch)·Ry(roll)
  Node.prototype.rotate = function (yaw, pitch, roll) {
    var cz = Math.cos(yaw || 0), sz = Math.sin(yaw || 0), cx = Math.cos(pitch || 0), sx = Math.sin(pitch || 0), cy = Math.cos(roll || 0), sy = Math.sin(roll || 0);
    this.R = [
      cz * cy - sz * sx * sy, -sz * cx, cz * sy + sz * sx * cy,
      sz * cy + cz * sx * sy, cz * cx, sz * sy - cz * sx * cy,
      -cx * sy, sx, cx * cy
    ];
    return this;
  };
  // 绕父空间里的点 (px,py,pz) 与轴 (0=x,1=y,2=z) 旋转（保持当前 R/T 作为静止姿态）
  Node.prototype.hinge = function (px, py, pz, axis, ang) {
    var c = Math.cos(ang), s = Math.sin(ang), R = this.R, T = this.T;
    var H = axis === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : axis === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1];
    var R2 = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (var r = 0; r < 3; r++) for (var k = 0; k < 3; k++) R2[r * 3 + k] = H[r * 3] * R[k] + H[r * 3 + 1] * R[3 + k] + H[r * 3 + 2] * R[6 + k];
    var tx = T[0] - px, ty = T[1] - py, tz = T[2] - pz;
    this.R = R2;
    this.T = [H[0] * tx + H[1] * ty + H[2] * tz + px, H[3] * tx + H[4] * ty + H[5] * tz + py, H[6] * tx + H[7] * ty + H[8] * tz + pz];
    return this;
  };
  // 记录静止姿态；之后每帧用 hingeRest 从静止姿态出发做铰接
  Node.prototype.setRest = function () { this.R0 = this.R.slice(); this.T0 = this.T.slice(); return this; };
  Node.prototype.hingeRest = function (px, py, pz, axis, ang) { this.R = this.R0.slice(); this.T = this.T0.slice(); return this.hinge(px, py, pz, axis, ang); };
  Node.prototype.add = function (c) { c.parent = this; this.children.push(c); return c; };
  Node.prototype.updateWorld = function () {
    var p = this.parent;
    if (!p) { this.Rw = this.R; this.Tw = this.T; }
    else {
      var A = p.Rw, B = this.R, T = this.T, R2 = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (var r = 0; r < 3; r++) for (var k = 0; k < 3; k++) R2[r * 3 + k] = A[r * 3] * B[k] + A[r * 3 + 1] * B[3 + k] + A[r * 3 + 2] * B[6 + k];
      this.Rw = R2;
      this.Tw = [A[0] * T[0] + A[1] * T[1] + A[2] * T[2] + p.Tw[0], A[3] * T[0] + A[4] * T[1] + A[5] * T[2] + p.Tw[1], A[6] * T[0] + A[7] * T[1] + A[8] * T[2] + p.Tw[2]];
    }
    for (var i = 0; i < this.children.length; i++) this.children[i].updateWorld();
  };
  // 局部点 → 世界坐标
  Node.prototype.toWorld = function (x, y, z, o) {
    var R = this.Rw, T = this.Tw;
    o[0] = R[0] * x + R[1] * y + R[2] * z + T[0]; o[1] = R[3] * x + R[4] * y + R[5] * z + T[1]; o[2] = R[6] * x + R[7] * y + R[8] * z + T[2];
    return o;
  };

  // ---------- 光照环境（0 白天 → 0.5 黄昏 → 1 夜晚） ----------
  function env(t, sunAzDeg) {
    t = clamp(t, 0, 1);
    var sunsetW = Math.max(0, 1 - Math.abs(t - 0.5) * 2.4);
    var nightW = Math.max(0, (t - 0.48) / 0.52);
    var elevDeg = t <= 0.5 ? lerp(58, 18, t * 2) : lerp(18, 40, (t - 0.5) * 2);
    var el = elevDeg * DEG, az = sunAzDeg * DEG, ce = Math.cos(el);
    var m3 = function (a, b, c) { return [lerp(lerp(a[0], b[0], sunsetW), c[0], nightW), lerp(lerp(a[1], b[1], sunsetW), c[1], nightW), lerp(lerp(a[2], b[2], sunsetW), c[2], nightW)]; };
    var shLen = clamp((1 / Math.max(Math.tan(el), 0.35)) * 0.52, 0.28, 1.65);
    return {
      t: t, sunsetW: sunsetW, nightW: nightW, dayW: Math.max(0, 1 - t * 2),
      lx: Math.cos(az) * ce, ly: Math.sin(az) * ce, lz: Math.sin(el),
      shDx: -Math.cos(az) * shLen, shDy: -Math.sin(az) * shLen, shLen: shLen,
      sh: m3([0.72, 0.77, 0.93], [0.60, 0.55, 0.80], [0.22, 0.27, 0.46]),
      mid: m3([0.94, 0.95, 1.0], [0.99, 0.85, 0.83], [0.36, 0.43, 0.64]),
      lit: m3([1.07, 1.05, 1.02], [1.20, 1.02, 0.85], [0.55, 0.64, 0.90]),
      hi: m3([1.15, 1.12, 1.06], [1.32, 1.11, 0.88], [0.70, 0.80, 1.03]),
      ground: m3([0.68, 0.73, 0.88], [0.58, 0.48, 0.62], [0.40, 0.46, 0.68]),
      outline: m3([0x1a, 0x1e, 0x28], [0x1c, 0x12, 0x1e], [0x06, 0x09, 0x14]),
      emisGlow: clamp((t - 0.32) / 0.42, 0, 1)
    };
  }

  // ---------- 舞台（帧缓冲 + 相机 + 渲染） ----------
  function Stage(o) {
    this.w = o.w; this.h = o.h;
    this.canvas = o.canvas;
    this.canvas.width = o.w; this.canvas.height = o.h;
    this.ctx = this.canvas.getContext('2d');
    this.cam = {
      yaw: (o.yaw || 0) * DEG, elev: (o.elev === undefined ? 38 : o.elev) * DEG,
      cx: o.cx === undefined ? (o.w >> 1) : o.cx, cy: o.cy === undefined ? Math.round(o.h * 0.62) : o.cy,
      tx: 0, ty: 0, ox: 0, oy: 0, c: 1, s: 0, sinE: 0.6, cosE: 0.8
    };
    this.time = o.time || 0;
    this.sunAz = o.sunAz === undefined ? 140 : o.sunAz;
    this.ground = o.ground || null;
    this.sky = o.sky || null;
    this.groundFx = null;                 // 地面额外光照 (X, Y, out, st) => void，往 out 里加 rgb
    this.wet = null;                      // 地面湿度 (X, Y) => 0..1；设置后渲染倒影
    this.wave = 1.2;                      // 倒影波纹幅度（美术像素）
    this.bg = o.bg === undefined ? 0x1c2030 : o.bg;
    this.roots = []; this.nodes = []; this.decals = []; this.pools = []; this.vox = null;
    this.outline = true; this.inner = true; this.shadows = true; this.glow = true;
    this.lift = o.lift === undefined ? 1 : o.lift;
    this.explode = 0; this.scan = 1;
    this.t = 0; this.spin = 0; this.frozen = false;
    this.post = null;
    this.env = env(this.time, this.sunAz);
    this._nextId = 1;
    this._alloc();
  }
  Stage.prototype._alloc = function () {
    var n = this.w * this.h;
    this.col = new Uint32Array(n);
    this.zb = new Float32Array(n);
    this.al = new Uint8Array(n);
    this.idb = new Uint8Array(n);
    this.em = new Uint8Array(n);
    this.sh = new Uint8Array(n);
    this.c8 = new Uint8Array(this.col.buffer);
    this.lt = new Float32Array(n * 3);
    this.rc = new Uint32Array(n);         // 倒影颜色
    this.rzb = new Float32Array(n);       // 倒影深度
    this.ral = new Uint8Array(n);         // 倒影覆盖
    this.img = this.ctx.createImageData(this.w, this.h);
    this.img32 = new Uint32Array(this.img.data.buffer);
  };
  Stage.prototype.resize = function (w, h) {
    this.w = w; this.h = h; this.canvas.width = w; this.canvas.height = h; this._alloc();
  };
  Stage.prototype.add = function (node) {
    this.roots.push(node);
    return node;
  };
  Stage.prototype.remove = function (node) {
    var i = this.roots.indexOf(node);
    if (i >= 0) this.roots.splice(i, 1);
  };
  // 每帧从根节点重新收集（子节点可以在 add 之后随时挂到父节点上）
  Stage.prototype.collect = function () {
    var list = this.nodes, next = this._nextId;
    list.length = 0;
    var walk = function (n) {
      if (!n.id) { n.id = next++; if (next > 249) next = 1; }
      list.push(n);
      for (var i = 0; i < n.children.length; i++) walk(n.children[i]);
    };
    for (var i = 0; i < this.roots.length; i++) walk(this.roots[i]);
    this._nextId = next;
  };
  var _pr = { x: 0, y: 0, d: 0 };
  // 世界坐标 → 屏幕（美术像素）与深度（越大越远）
  Stage.prototype.project = function (X, Y, Z, o) {
    var cam = this.cam, dx = X - cam.tx, dy = Y - cam.ty;
    var xr = dx * cam.c - dy * cam.s, yr = dx * cam.s + dy * cam.c;
    o = o || _pr;
    o.x = cam.cx + cam.ox + xr;
    o.y = cam.cy + cam.oy - (yr * cam.sinE + Z * cam.cosE);
    o.d = yr * cam.cosE - Z * cam.sinE;
    return o;
  };
  Stage.prototype.beginFrame = function () {
    var cam = this.cam;
    cam.c = Math.cos(cam.yaw); cam.s = Math.sin(cam.yaw);
    cam.sinE = Math.max(0.05, Math.sin(cam.elev)); cam.cosE = Math.cos(cam.elev);
    // 跟随目标时把世界滚动吸附到整像素（避免亚像素重采样闪烁）
    cam.ox = 0; cam.oy = 0;
    if (cam.follow) {
      var xr = cam.follow[0] * cam.c - cam.follow[1] * cam.s, yr = cam.follow[0] * cam.s + cam.follow[1] * cam.c;
      cam.ox = Math.round(xr) - xr;
      cam.oy = Math.round(-yr * cam.sinE) + yr * cam.sinE;
    }
    this.env = env(this.time, this.sunAz);
    this.collect();
    for (var i = 0; i < this.roots.length; i++) this.roots[i].updateWorld();
  };
  // 地面光斑：{x,y,rx,ry,rot,r,g,b,k}
  Stage.prototype.poolsPass = function () {
    var lt = this.lt, cam = this.cam, W = this.w, H = this.h, c = cam.c, s = cam.s, sinE = cam.sinE;
    lt.fill(0);
    for (var pi = 0; pi < this.pools.length; pi++) {
      var p = this.pools[pi];
      if (!(p.k > 0.004)) continue;
      var dx0 = p.x - cam.tx, dy0 = p.y - cam.ty;
      var sx = cam.cx + cam.ox + dx0 * c - dy0 * s, sy = cam.cy + cam.oy - (dx0 * s + dy0 * c) * sinE;
      var R = Math.max(p.rx, p.ry);
      var x0 = Math.max(0, Math.floor(sx - R - 1)), x1 = Math.min(W - 1, Math.ceil(sx + R + 1));
      var y0 = Math.max(0, Math.floor(sy - R * sinE - 1)), y1 = Math.min(H - 1, Math.ceil(sy + R * sinE + 1));
      var cr = Math.cos(p.rot || 0), sr = Math.sin(p.rot || 0);
      for (var y = y0; y <= y1; y++) {
        var Yr = -(y + 0.5 - cam.cy - cam.oy) / sinE;
        for (var x = x0; x <= x1; x++) {
          var Xr = x + 0.5 - cam.cx - cam.ox;
          var X = Xr * c + Yr * s + cam.tx, Y = -Xr * s + Yr * c + cam.ty;
          var ex = X - p.x, ey = Y - p.y;
          var lu = (ex * cr + ey * sr) / p.rx, lv = (-ex * sr + ey * cr) / p.ry;
          var d2 = lu * lu + lv * lv;
          if (d2 >= 1) continue;
          var f = p.k * (d2 < 0.22 ? 1 : d2 < 0.55 ? 0.55 : 0.24);
          var q = (y * W + x) * 3;
          lt[q] += p.r * f; lt[q + 1] += p.g * f; lt[q + 2] += p.b * f;
        }
      }
    }
  };
  var _g = [0, 0, 0];
  Stage.prototype.groundPass = function () {
    var W = this.w, H = this.h, col = this.col, sh = this.sh, lt = this.lt, cam = this.cam, e = this.env;
    var c = cam.c, s = cam.s, sinE = cam.sinE, bg = this.bg === null ? 0 : packC(this.bg);
    var gm = e.ground, ground = this.ground, sky = this.sky, groundFx = this.groundFx, wet = this.wet;
    var rc = this.rc, ral = this.ral, wave = this.wave, tt = this.t;
    for (var y = 0; y < H; y++) {
      var Yr = -(y + 0.5 - cam.cy - cam.oy) / sinE;
      for (var x = 0; x < W; x++) {
        var p = y * W + x, r = 0, g = 0, b = 0, has = false, X = 0, Y = 0;
        if (ground || groundFx || wet) {
          var Xr = x + 0.5 - cam.cx - cam.ox;
          X = Xr * c + Yr * s + cam.tx; Y = -Xr * s + Yr * c + cam.ty;
        }
        if (ground) {
          _g[0] = 0; _g[1] = 0; _g[2] = 0;
          // ground 返回 false 表示这里没有地面（改画天空）
          if (ground(X, Y, _g, this) !== false) { r = _g[0]; g = _g[1]; b = _g[2]; has = true; }
        }
        if (!has) {
          if (sky) { _g[0] = 0; _g[1] = 0; _g[2] = 0; sky(x, y, _g, this); r = _g[0]; g = _g[1]; b = _g[2]; }
          else { col[p] = bg; continue; }
        } else {
          if (sh[p]) { r *= gm[0]; g *= gm[1]; b *= gm[2]; }
          var q = p * 3;
          r += lt[q]; g += lt[q + 1]; b += lt[q + 2];
          if (groundFx) { _g[0] = 0; _g[1] = 0; _g[2] = 0; groundFx(X, Y, _g, this); r += _g[0]; g += _g[1]; b += _g[2]; }
          if (wet) {
            var wv = wet(X, Y);
            if (wv > 0.03) {
              var wx = x + Math.round(Math.sin(y * 0.9 + tt * 2.2) * wave), wy = y + Math.round(Math.sin(x * 0.35 + y * 0.6 + tt * 1.6) * wave * 0.5);
              if (wx >= 0 && wy >= 0 && wx < W && wy < H) {
                var rp = wy * W + wx;
                if (ral[rp]) { var k = rc[rp]; r = lerp(r, (k & 255) * 0.7, wv); g = lerp(g, ((k >> 8) & 255) * 0.7, wv); b = lerp(b, ((k >> 16) & 255) * 0.7, wv); }
              }
            }
          }
        }
        col[p] = pack(r, g, b);
      }
    }
  };
  function shadeVox(vol, i, R, e, tint, snowLvl) {
    var rgbA = vol.rgb, p = i * 3, r = rgbA[p], g = rgbA[p + 1], b = rgbA[p + 2];
    if (vol.emis[i]) {
      var k = 1 + e.emisGlow * 0.42;
      return pack(r * k + e.emisGlow * 28, g * k + e.emisGlow * 24, b * k + e.emisGlow * 18);
    }
    var nx = vol.nx[i], ny = vol.ny[i], nz = vol.nz[i];
    var nd = (R[0] * nx + R[1] * ny + R[2] * nz) * e.lx + (R[3] * nx + R[4] * ny + R[5] * nz) * e.ly + (R[6] * nx + R[7] * ny + R[8] * nz) * e.lz;
    var m = nd > 0.78 ? e.hi : nd > 0.28 ? e.lit : nd > -0.16 ? e.mid : e.sh;
    var a = vol.ao[i];
    if (snowLvl > 0 && vol.snow[i] && vol.snow[i] <= snowLvl) { r = 236; g = 242; b = 250; }
    if (tint) { r *= tint[0]; g *= tint[1]; b *= tint[2]; }
    return pack(r * m[0] * a, g * m[1] * a, b * m[2] * a);
  }
  // Cache only exposed faces. A stack of horizontal planes leaves gaps at
  // higher sample rates, especially on weapons tilted towards the camera.
  const shells = new WeakMap();
  function outerFaces(v) {
    const faces = [[],[],[],[],[],[]], w=v.w, h=v.h, last=v.n-1, area=v.area, occ=v.occ;
    for(let z=0;z<=last;z++){
      const b=v.bounds[z];if(!b||b.empty)continue;
      for(let y=b.minY;y<=b.maxY;y++)for(let x=b.minX;x<=b.maxX;x++){
        const i=z*area+y*w+x;
        if(!occ[i])continue;
        if(!x||!occ[i-1])faces[0].push(i);
        if(x===w-1||!occ[i+1])faces[1].push(i);
        if(!y||!occ[i-w])faces[2].push(i);
        if(y===h-1||!occ[i+w])faces[3].push(i);
        if(!z||!occ[i-area])faces[4].push(i);
        if(z===last||!occ[i+area])faces[5].push(i)
      }
    }
    const shell={bounds:v.bounds,faces:faces.map(a=>{
      const coords=new Uint32Array(a.length*2);
      for(let j=0;j<a.length;j++){
        const i=a[j],z=i/area|0,y=(i-z*area)/w|0,x=i-z*area-y*w;
        coords[j*2]=i;coords[j*2+1]=x+(y<<10)+(z<<20)
      }
      return coords
    })};
    shells.set(v,shell);return shell
  }
  // Orthographic projection in device-independent model units. Resolution
  // affects screen coordinates only, so muzzle and depth tests stay in sync.
  function rasterSolid(st,v,o,rate) {
    let shell=shells.get(v);
    if(!shell||shell.bounds!==v.bounds)shell=outerFaces(v);
    const R=o.Rw,T=o.Tw,cam=st.cam,W=st.w,H=st.h;
    const zb=st.zb,col=st.col,al=st.al,idb=st.idb,em=st.em,emis=v.emis,id=o.id;
    const basis=st.faceBasis||(st.faceBasis=new Float64Array(9));
    for(let k=0;k<3;k++){
      const scale=k===2?o.sz:o.sx;
      const right=R[k]*cam.c-R[k+3]*cam.s,forward=R[k]*cam.s+R[k+3]*cam.c;
      basis[k]=right*scale*rate;
      basis[k+3]=-(forward*cam.sinE+R[k+6]*cam.cosE)*scale*rate;
      basis[k+6]=(forward*cam.cosE-R[k+6]*cam.sinE)*scale
    }
    const origin=st.project(T[0],T[1],T[2]);
    // Tight conservative screen bounds with one extra pixel for the silhouette.
    if(st.tight){
      const x=origin.x*rate+v.n*.5*basis[2],y=origin.y*rate+v.n*.5*basis[5];
      const hx=.5*(v.w*Math.abs(basis[0])+v.h*Math.abs(basis[1])+v.n*Math.abs(basis[2]))+2;
      const hy=.5*(v.w*Math.abs(basis[3])+v.h*Math.abs(basis[4])+v.n*Math.abs(basis[5]))+2;
      st.tight.x=Math.min(st.tight.x,Math.floor(x-hx));st.tight.y=Math.min(st.tight.y,Math.floor(y-hy));
      st.tight.r=Math.max(st.tight.r,Math.ceil(x+hx));st.tight.b=Math.max(st.tight.b,Math.ceil(y+hy))
    }
    const L0=R[0]*st.env.lx+R[3]*st.env.ly+R[6]*st.env.lz;
    const L1=R[1]*st.env.lx+R[4]*st.env.ly+R[7]*st.env.lz;
    const L2=R[2]*st.env.lx+R[5]*st.env.ly+R[8]*st.env.lz;
    const sx=origin.x*rate-v.w*.5*basis[0]-v.h*.5*basis[1];
    const sy=origin.y*rate-v.w*.5*basis[3]-v.h*.5*basis[4];
    const sd=origin.d-v.w*.5*basis[6]-v.h*.5*basis[7];
    for(let k=0;k<3;k++){
      const side=basis[k+6]<0?1:0,list=shell.faces[k*2+side];
      const u=(k+1)%3,b=(k+2)%3;
      const ax=basis[u],ay=basis[u+3],bx=basis[b],by=basis[b+3],det=ax*by-ay*bx;
      if(Math.abs(det)<.00001)continue;
      const du=by/det,dv=-ay/det,eu=-bx/det,ev=ax/det;
      const x0=Math.min(0,ax)+Math.min(0,bx),x1=Math.max(0,ax)+Math.max(0,bx);
      const y0=Math.min(0,ay)+Math.min(0,by),y1=Math.max(0,ay)+Math.max(0,by);
      const ox=sx+side*basis[k]-.5,oy=sy+side*basis[k+3]-.5,od=sd+side*basis[k+6];
      const ux=basis[u+6],vx=basis[b+6],m0=basis[0],m1=basis[1],m2=basis[2];
      const m3=basis[3],m4=basis[4],m5=basis[5],m6=basis[6],m7=basis[7],m8=basis[8];
      for(let j=0;j<list.length;j+=2){
        const i=list[j],xyz=list[j+1],z=xyz>>>20,y=(xyz>>>10)&1023,x=xyz&1023;
        const X=ox+x*m0+y*m1+z*m2;
        const Y=oy+x*m3+y*m4+z*m5;
        const left=Math.max(0,Math.ceil(X+x0-1e-6)),right=Math.min(W-1,Math.floor(X+x1+1e-6));
        const top=Math.max(0,Math.ceil(Y+y0-1e-6)),bottom=Math.min(H-1,Math.floor(Y+y1+1e-6));
        if(left>right||top>bottom)continue;
        const D=od+x*m6+y*m7+z*m8,A=(left-X)*du,B=(left-X)*dv;
        let color=0;
        for(let py=top;py<=bottom;py++){
          let a=A+(py-Y)*eu,beta=B+(py-Y)*ev;
          const end=py*W+right;
          for(let p=py*W+left;p<=end;p++,a+=du,beta+=dv){
            if(a<-.000001||a>=.999999||beta<-.000001||beta>=.999999)continue;
            const d=D+a*ux+beta*vx;
            if(d>=zb[p]-Z_EPS)continue;
            if(!color){
              if(v.emis[i]||o.tint)color=shadeVox(v,i,R,st.env,o.tint,0);
              else{
                const nd=v.nx[i]*L0+v.ny[i]*L1+v.nz[i]*L2,e=st.env;
                const tone=nd>.78?e.hi:nd>.28?e.lit:nd>-.16?e.mid:e.sh;
                const ao=v.ao[i],p3=i*3,rgb=v.rgb;
                color=pack(rgb[p3]*tone[0]*ao,rgb[p3+1]*tone[1]*ao,rgb[p3+2]*tone[2]*ao)
              }
            }
            zb[p]=d;al[p]=1;col[p]=color;idb[p]=id;em[p]=emis[i]
          }
        }
      }
    }
  }
  // 一层切片 = 一个平面：逆映射到屏幕像素，共享深度缓冲
  // mode: 0 正常 / 1 地面投影 / 2 镜像倒影
  function rasterSlice(st, vol, z, Rw, Tw, o, mode, rate) {
    var b = vol.bounds[z];
    if (!b || b.empty) return;
    var w = vol.w, h = vol.h, area = vol.area, zBase = z * area, occ = vol.occ;
    var W = st.w, H = st.h, cam = st.cam, e = st.env;
    var ex = o.explode || 0;
    var sc = o.sx === undefined ? 1 : o.sx, sz = o.sz === undefined ? 1 : o.sz;
    var lx = (-w * 0.5 + (o.dx ? o.dx[z] : 0)) * sc, ly = (-h * 0.5 + (o.dy ? o.dy[z] : 0)) * sc, lz = (z + 0.5 + z * ex) * sz;
    var Ox = Rw[0] * lx + Rw[1] * ly + Rw[2] * lz + Tw[0];
    var Oy = Rw[3] * lx + Rw[4] * ly + Rw[5] * lz + Tw[1];
    var Oz = Rw[6] * lx + Rw[7] * ly + Rw[8] * lz + Tw[2];
    var Ux = Rw[0] * sc, Uy = Rw[3] * sc, Uz = Rw[6] * sc, Vx = Rw[1] * sc, Vy = Rw[4] * sc, Vz = Rw[7] * sc;
    var c = cam.c, s = cam.s, sinE = cam.sinE, cosE = cam.cosE;
    var spacing = cosE * st.lift;
    if (mode === 1) {
      var kx = e.shDx, ky = e.shDy;
      Ox += Oz * kx; Oy += Oz * ky; Oz = 0;
      var uzx = Uz * kx, uzy = Uz * ky, vzx = Vz * kx, vzy = Vz * ky;
      Ux += uzx; Uy += uzy; Uz = 0; Vx += vzx; Vy += vzy; Vz = 0;
    }
    var ddx = Ox - cam.tx, ddy = Oy - cam.ty;
    var ox = ddx * c - ddy * s, oy = ddx * s + ddy * c;
    var ux = Ux * c - Uy * s, uy = Ux * s + Uy * c;
    var vx = Vx * c - Vy * s, vy = Vx * s + Vy * c;
    var upright = Uz === 0 && Vz === 0;
    var zScreen = mode === 1 ? 0 : upright ? Tw[2] * cosE + Math.round(z * sz * (spacing + ex * st.lift)) : Oz * cosE;
    if (mode === 2) { zScreen = -zScreen; Oz = -Oz; Uz = -Uz; Vz = -Vz; }
    var sx0 = cam.cx + cam.ox + ox, sy0 = cam.cy + cam.oy - (oy * sinE + zScreen);
    var ax = ux, ay = -(uy * sinE + Uz * cosE), bx = vx, by = -(vy * sinE + Vz * cosE);
    if(rate){sx0*=rate;sy0*=rate;ax*=rate;ay*=rate;bx*=rate;by*=rate}
    var det = ax * by - ay * bx;
    var d0 = oy * cosE - Oz * sinE, da = uy * cosE - Uz * sinE, db = vy * cosE - Vz * sinE;
    var u0 = b.minX, u1 = b.maxX + 1, v0 = b.minY, v1 = b.maxY + 1;
    var xa = sx0 + u0 * ax + v0 * bx, xb = sx0 + u1 * ax + v0 * bx, xc = sx0 + u0 * ax + v1 * bx, xd = sx0 + u1 * ax + v1 * bx;
    var ya = sy0 + u0 * ay + v0 * by, yb = sy0 + u1 * ay + v0 * by, yc = sy0 + u0 * ay + v1 * by, yd = sy0 + u1 * ay + v1 * by;
    var x0 = Math.max(0, Math.floor(Math.min(xa, xb, xc, xd))), x1 = Math.min(W - 1, Math.ceil(Math.max(xa, xb, xc, xd)) - 1);
    var y0 = Math.max(0, Math.floor(Math.min(ya, yb, yc, yd))), y1 = Math.min(H - 1, Math.ceil(Math.max(ya, yb, yc, yd)) - 1);
    if (x0 > x1 || y0 > y1) return;
    var mir = mode === 2;
    var col = mir ? st.rc : st.col, zb = mir ? st.rzb : st.zb, al = mir ? st.ral : st.al, idb = st.idb, em = st.em, sh = st.sh;
    var snowLvl = o.snow * 4.2;
    // A thin rotor can turn its local z slices edge-on. At these angles
    // cover the projected voxel footprint instead of sampling empty gaps.
    if (st.solidParts && mode === 0 && !upright && Math.abs(det) < .36 * sc * sc) {
      var extent = .68 * sc;
      for (var row = b.minY; row <= b.maxY; row++) for (var colX = b.minX; colX <= b.maxX; colX++) {
        var vi = zBase + row * w + colX;
        if (!occ[vi]) continue;
        if (colX>0 && row>0 && z>0 && colX+1<w && row+1<h && z+1<vol.n &&
            occ[vi-1] && occ[vi+1] && occ[vi-w] && occ[vi+w] && occ[vi-area] && occ[vi+area]) continue;
        var fx = sx0 + (colX+.5)*ax + (row+.5)*bx, fy = sy0 + (colX+.5)*ay + (row+.5)*by;
        var depth = d0 + (colX+.5)*da + (row+.5)*db;
        var lastX = Math.min(W-1, Math.floor(fx+extent-.5)), lastY = Math.min(H-1, Math.floor(fy+extent-.5));
        var material = 0;
        for (var sy = Math.max(0, Math.ceil(fy-extent-.5)); sy<=lastY; sy++)
          for (var sx = Math.max(0, Math.ceil(fx-extent-.5)); sx<=lastX; sx++) {
            var ix = sy*W+sx;
            if (depth >= zb[ix]-Z_EPS) continue;
            if (!material) material=shadeVox(vol, vi, Rw, e, o.tint, snowLvl);
            zb[ix]=depth; al[ix]=1; col[ix]=material; idb[ix]=o.id; em[ix]=vol.emis[vi];
          }
      }
      return;
    }
    if (Math.abs(det) < 0.02) {
      // 平面几乎侧对镜头：退化为逐体素点绘（此时它本来就只有 1 像素厚）
      for (var yy = b.minY; yy <= b.maxY; yy++) for (var xx = b.minX; xx <= b.maxX; xx++) {
        var ii = zBase + yy * w + xx;
        if (!occ[ii]) continue;
        var uu = xx + 0.5, vv = yy + 0.5;
        var px = Math.floor(sx0 + uu * ax + vv * bx), py = Math.floor(sy0 + uu * ay + vv * by);
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        var pp = py * W + px;
        if (mode === 1) { sh[pp] = 1; continue; }
        var dd = d0 + uu * da + vv * db;
        if (dd >= zb[pp] - Z_EPS) continue;
        zb[pp] = dd; al[pp] = 1;
        col[pp] = shadeVox(vol, ii, Rw, e, o.tint, snowLvl);
        if (!mir) { idb[pp] = o.id; if (vol.emis[ii]) em[pp] = 1; }
      }
      return;
    }
    var idet = 1 / det, dux = by * idet, dvx = -ay * idet;
    if(mode===1){
      // Shadows are a union; overlapping plates need no extra occupancy lookup.
      for(var sy=y0;sy<=y1;sy++){
        var delta=sy+.5-sy0,startX=x0+.5-sx0;
        var su=(startX*by-delta*bx)*idet,sv=(ax*delta-ay*startX)*idet;
        for(var sp=sy*W+x0,last=sy*W+x1;sp<=last;sp++,su+=dux,sv+=dvx){
          if(!sh[sp]&&su>=0&&sv>=0&&su<w&&sv<h&&occ[zBase+(sv|0)*w+(su|0)])sh[sp]=1
        }
      }
      return
    }
    for (var y = y0; y <= y1; y++) {
      var dy = y + 0.5 - sy0, dx = x0 + 0.5 - sx0;
      var u = (dx * by - dy * bx) * idet, v = (ax * dy - ay * dx) * idet;
      var p = y * W + x0;
      for (var x = x0; x <= x1; x++, p++, u += dux, v += dvx) {
        if (u < 0 || v < 0 || u >= w || v >= h) continue;
        var i = zBase + (v | 0) * w + (u | 0);
        if (!occ[i]) continue;
        if (mode === 1) { sh[p] = 1; continue; }
        var d = d0 + u * da + v * db;
        if (d >= zb[p] - Z_EPS) continue;
        zb[p] = d; al[p] = 1;
        col[p] = shadeVox(vol, i, Rw, e, o.tint, snowLvl);
        if (!mir) { idb[p] = o.id; if (vol.emis[i]) em[p] = 1; }
      }
    }
  }
  // 贴花：一块带纹理的平面（屏幕、招牌、字牌），与体素共用深度缓冲
  function rasterDecal(st, d) {
    var cam = st.cam, e = st.env, W = st.w, H = st.h, Rw = d.Rw, Tw = d.Tw;
    var O = d.o, U = d.u, V = d.v;
    var Ox = Rw[0] * O[0] + Rw[1] * O[1] + Rw[2] * O[2] + Tw[0], Oy = Rw[3] * O[0] + Rw[4] * O[1] + Rw[5] * O[2] + Tw[1], Oz = Rw[6] * O[0] + Rw[7] * O[1] + Rw[8] * O[2] + Tw[2];
    var Ux = Rw[0] * U[0] + Rw[1] * U[1] + Rw[2] * U[2], Uy = Rw[3] * U[0] + Rw[4] * U[1] + Rw[5] * U[2], Uz = Rw[6] * U[0] + Rw[7] * U[1] + Rw[8] * U[2];
    var Vx = Rw[0] * V[0] + Rw[1] * V[1] + Rw[2] * V[2], Vy = Rw[3] * V[0] + Rw[4] * V[1] + Rw[5] * V[2], Vz = Rw[6] * V[0] + Rw[7] * V[1] + Rw[8] * V[2];
    var c = cam.c, s = cam.s, sinE = cam.sinE, cosE = cam.cosE;
    var ddx = Ox - cam.tx, ddy = Oy - cam.ty;
    var ox = ddx * c - ddy * s, oy = ddx * s + ddy * c;
    var ux = Ux * c - Uy * s, uy = Ux * s + Uy * c, vx = Vx * c - Vy * s, vy = Vx * s + Vy * c;
    var sx0 = cam.cx + cam.ox + ox, sy0 = cam.cy + cam.oy - (oy * sinE + Oz * cosE);
    var ax = ux, ay = -(uy * sinE + Uz * cosE), bx = vx, by = -(vy * sinE + Vz * cosE);
    var det = ax * by - ay * bx;
    if (Math.abs(det) < 0.02) return;
    var tw = d.tw, th = d.th;
    var xa = sx0, xb = sx0 + tw * ax, xc = sx0 + th * bx, xd = sx0 + tw * ax + th * bx;
    var ya = sy0, yb = sy0 + tw * ay, yc = sy0 + th * by, yd = sy0 + tw * ay + th * by;
    var x0 = Math.max(0, Math.floor(Math.min(xa, xb, xc, xd))), x1 = Math.min(W - 1, Math.ceil(Math.max(xa, xb, xc, xd)) - 1);
    var y0 = Math.max(0, Math.floor(Math.min(ya, yb, yc, yd))), y1 = Math.min(H - 1, Math.ceil(Math.max(ya, yb, yc, yd)) - 1);
    var d0 = oy * cosE - Oz * sinE, da = uy * cosE - Uz * sinE, db = vy * cosE - Vz * sinE;
    var idet = 1 / det, dux = by * idet, dvx = -ay * idet;
    var tex = d.tex, col = st.col, zb = st.zb, al = st.al, idb = st.idb, em = st.em;
    var boost = 1 + e.emisGlow * 0.35, glow = e.emisGlow;
    for (var y = y0; y <= y1; y++) {
      var dy = y + 0.5 - sy0, dx = x0 + 0.5 - sx0;
      var u = (dx * by - dy * bx) * idet, v = (ax * dy - ay * dx) * idet;
      var p = y * W + x0;
      for (var x = x0; x <= x1; x++, p++, u += dux, v += dvx) {
        if (u < 0 || v < 0 || u >= tw || v >= th) continue;
        var t = tex[(v | 0) * tw + (u | 0)];
        if (!t) continue;
        var dpt = d0 + u * da + v * db;
        if (dpt >= zb[p] - Z_EPS) continue;
        zb[p] = dpt; al[p] = 1; idb[p] = d.id;
        if (d.emis) {
          em[p] = 1;
          col[p] = pack((t & 255) * boost + glow * 28, ((t >> 8) & 255) * boost + glow * 24, ((t >> 16) & 255) * boost + glow * 18);
        } else col[p] = t;
      }
    }
  }
  Stage.prototype.voxPass = function () {
    var v = this.vox; if (!v || !v.n) return;
    var W = this.w, H = this.h, pr = { x: 0, y: 0, d: 0 };
    for (var i = 0; i < v.n; i++) {
      this.project(v.x[i], v.y[i], v.z[i], pr);
      var px = Math.floor(pr.x), py = Math.floor(pr.y);
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      var p = py * W + px;
      if (pr.d >= this.zb[p]) continue;
      this.zb[p] = pr.d; this.al[p] = 1; this.idb[p] = 250;
      this.col[p] = v.c[i];
      if (v.e[i]) this.em[p] = 1;
    }
  };
  Stage.prototype.outlinePass = function () {
    var W = this.w, H = this.h, col = this.col, al = this.al, idb = this.idb, zb = this.zb, e = this.env;
    var ol = pack(e.outline[0], e.outline[1], e.outline[2]), inner = this.inner;
    var t=this.tight,l=t?Math.max(0,t.x):0,r=t?Math.min(t.r,W):W,b=t?Math.min(t.b,H):H;
    for (var y = t?Math.max(0,t.y):0; y < b; y++) for (var x = l; x < r; x++) {
      var p = y * W + x;
      if (!al[p]) {
        if ((x > 0 && al[p - 1]) || (x < W - 1 && al[p + 1]) || (y > 0 && al[p - W]) || (y < H - 1 && al[p + W])) col[p] = ol;
      } else if (inner) {
        var id = idb[p], d = zb[p] - 0.75;
        if ((x > 0 && idb[p - 1] && idb[p - 1] !== id && zb[p - 1] < d) || (x < W - 1 && idb[p + 1] && idb[p + 1] !== id && zb[p + 1] < d) ||
          (y > 0 && idb[p - W] && idb[p - W] !== id && zb[p - W] < d) || (y < H - 1 && idb[p + W] && idb[p + W] !== id && zb[p + W] < d)) col[p] = ol;
      }
    }
  };
  Stage.prototype.haloPass = function () {
    var W = this.w, H = this.h, col = this.col, em = this.em, e = this.env, k = e.emisGlow * 0.5;
    if (k < 0.06) return;
    var c8 = this.c8;
    for (var y = 1; y < H - 1; y++) for (var x = 1; x < W - 1; x++) {
      var p = y * W + x;
      if (em[p]) continue;
      var s = em[p - 1] ? p - 1 : em[p + 1] ? p + 1 : em[p - W] ? p - W : em[p + W] ? p + W : -1;
      if (s < 0) continue;
      var q = p * 4, t = s * 4;
      c8[q] = Math.min(255, c8[q] + c8[t] * k); c8[q + 1] = Math.min(255, c8[q + 1] + c8[t + 1] * k); c8[q + 2] = Math.min(255, c8[q + 2] + c8[t + 2] * k);
    }
  };
  // 屏幕空间画点（不做深度测试）；a<1 时混合
  Stage.prototype.pix = function (x, y, c, a) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    var p = y * this.w + x;
    if (a === undefined || a >= 1) { this.col[p] = c; return; }
    var d = this.col[p], r = d & 255, g = (d >> 8) & 255, b = (d >> 16) & 255;
    this.col[p] = pack(lerp(r, c & 255, a), lerp(g, (c >> 8) & 255, a), lerp(b, (c >> 16) & 255, a));
  };
  // 带深度测试的屏幕空间画点（depth 越小越近）
  Stage.prototype.pixZ = function (x, y, c, depth, em) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    var p = y * this.w + x;
    if (depth >= this.zb[p]) return;
    this.col[p] = c;
    if (em) this.em[p] = 1;
  };
  Stage.prototype.render = function () {
    this.beginFrame();
    var W = this.w, H = this.h, nodes = this.nodes, e = this.env;
    this.zb.fill(Infinity); this.al.fill(0); this.idb.fill(0); this.em.fill(0); this.sh.fill(0);
    var o = { id: 0, dx: null, dy: null, tint: null, snow: 0, explode: 0, sx: 1, sz: 1 };
    var n, z, zMax, vol;
    if (this.shadows) {
      for (var i = 0; i < nodes.length; i++) {
        n = nodes[i]; vol = n.vol;
        if (!n.visible || !vol || n.noShadow) continue;
        if (vol.dirty) vol.finalize();
        zMax = Math.max(1, Math.ceil(vol.n * this.scan * n.scan));
        o.dx = n.dx; o.dy = n.dy; o.explode = this.explode; o.sx = n.sx; o.sz = n.sz;
        for (z = 0; z < zMax; z++) rasterSlice(this, vol, z, n.Rw, n.Tw, o, 1);
      }
    }
    // 镜像倒影（湿地面）：把每个节点按 z→-z 再画一遍到独立缓冲
    if (this.wet) {
      this.rc.fill(0); this.rzb.fill(Infinity); this.ral.fill(0);
      for (var wi = 0; wi < nodes.length; wi++) {
        n = nodes[wi]; vol = n.vol;
        if (!n.visible || !vol) continue;
        if (vol.dirty) vol.finalize();
        zMax = Math.max(1, Math.ceil(vol.n * this.scan * n.scan));
        o.dx = n.dx; o.dy = n.dy; o.explode = this.explode; o.sx = n.sx; o.sz = n.sz;
        for (z = 0; z < zMax; z++) rasterSlice(this, vol, z, n.Rw, n.Tw, o, 2);
      }
    }
    // 发光体素自动生成地面光斑
    if (e.emisGlow > 0.05) {
      var pr = { x: 0, y: 0, d: 0 }, wp = [0, 0, 0];
      for (var ni = 0; ni < nodes.length; ni++) {
        n = nodes[ni]; vol = n.vol;
        if (!n.visible || !vol || !n.pools || !vol.seeds.length) continue;
        var step = Math.max(1, Math.floor(vol.seeds.length / n.pools));
        for (var si = 0; si < vol.seeds.length; si += step) {
          var sd = vol.seeds[si];
          n.toWorld(sd.x, sd.y, sd.z, wp);
          if (wp[2] > vol.n * 0.75) continue;
          this.pools.push({ x: wp[0], y: wp[1], rx: n.poolR, ry: n.poolR, rot: 0, r: sd.r, g: sd.g, b: sd.b, k: e.emisGlow * 0.5, auto: true });
        }
      }
    }
    this.poolsPass();
    for (var ai = this.pools.length - 1; ai >= 0; ai--) if (this.pools[ai].auto) this.pools.splice(ai, 1);
    this.groundPass();
    for (var j = 0; j < nodes.length; j++) {
      n = nodes[j]; vol = n.vol;
      if (!n.visible || !vol) continue;
      if (vol.dirty) vol.finalize();
      zMax = Math.max(1, Math.ceil(vol.n * this.scan * n.scan));
      o.id = n.id; o.dx = n.dx; o.dy = n.dy; o.tint = n.tint; o.snow = n.snow; o.explode = this.explode; o.sx = n.sx; o.sz = n.sz;
      for (z = 0; z < zMax; z++) rasterSlice(this, vol, z, n.Rw, n.Tw, o, 0);
    }
    for (var di = 0; di < this.decals.length; di++) {
      var d = this.decals[di];
      if (d.node && !d.node.visible) continue;
      if (!d.id) { d.id = this._nextId++; if (this._nextId > 249) this._nextId = 1; }
      d.Rw = d.node ? d.node.Rw : IDENT; d.Tw = d.node ? d.node.Tw : ZERO;
      rasterDecal(this, d);
    }
    this.voxPass();
    if (this.outline) this.outlinePass();
    if (this.glow) this.haloPass();
    if (this.post) this.post(this);
    this.img32.set(this.col);
    this.ctx.putImageData(this.img, 0, 0);
  };
  var IDENT = [1, 0, 0, 0, 1, 0, 0, 0, 1], ZERO = [0, 0, 0];
  Stage.prototype.frame = function (dt, update) {
    if (!this.frozen) this.t += dt;
    if (this.spin && !this.frozen) this.cam.yaw += this.spin * dt;
    if (update) update(this, dt);
    this.render();
  };
  // 当前画面里物体覆盖的包围盒（美术像素），用于验收
  Stage.prototype.bbox = function () {
    var W = this.w, H = this.h, al = this.al, x0 = W, x1 = -1, y0 = H, y1 = -1;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (al[y * W + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 < 0 ? null : { x0: x0, y0: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  };

  // ---------- 粒子（自由体素） ----------
  function Particles(n) {
    this.cap = n; this.n = 0;
    this.x = new Float32Array(n); this.y = new Float32Array(n); this.z = new Float32Array(n);
    this.vx = new Float32Array(n); this.vy = new Float32Array(n); this.vz = new Float32Array(n);
    this.life = new Float32Array(n); this.age = new Float32Array(n);
    this.c = new Uint32Array(n); this.e = new Uint8Array(n); this.g = new Float32Array(n); this.bounce = new Float32Array(n);
    this.floor = 0;
  }
  Particles.prototype.spawn = function (x, y, z, vx, vy, vz, life, c, em, grav, bounce) {
    if (this.n >= this.cap) return -1;
    var i = this.n++;
    this.x[i] = x; this.y[i] = y; this.z[i] = z; this.vx[i] = vx; this.vy[i] = vy; this.vz[i] = vz;
    this.life[i] = life; this.age[i] = 0; this.c[i] = c; this.e[i] = em ? 1 : 0; this.g[i] = grav === undefined ? 60 : grav; this.bounce[i] = bounce === undefined ? 0.4 : bounce;
    return i;
  };
  Particles.prototype.update = function (dt, drag) {
    drag = drag || 0;
    for (var i = 0; i < this.n; i++) {
      this.age[i] += dt;
      if (this.age[i] >= this.life[i]) {
        var l = --this.n;
        this.x[i] = this.x[l]; this.y[i] = this.y[l]; this.z[i] = this.z[l]; this.vx[i] = this.vx[l]; this.vy[i] = this.vy[l]; this.vz[i] = this.vz[l];
        this.life[i] = this.life[l]; this.age[i] = this.age[l]; this.c[i] = this.c[l]; this.e[i] = this.e[l]; this.g[i] = this.g[l]; this.bounce[i] = this.bounce[l];
        i--; continue;
      }
      this.vz[i] -= this.g[i] * dt;
      if (drag) { var k = Math.exp(-drag * dt); this.vx[i] *= k; this.vy[i] *= k; this.vz[i] *= k; }
      this.x[i] += this.vx[i] * dt; this.y[i] += this.vy[i] * dt; this.z[i] += this.vz[i] * dt;
      if (this.z[i] < this.floor) {
        this.z[i] = this.floor;
        if (this.vz[i] < 0) { this.vz[i] = -this.vz[i] * this.bounce[i]; this.vx[i] *= 0.7; this.vy[i] *= 0.7; if (Math.abs(this.vz[i]) < 4) this.vz[i] = 0; }
      }
    }
  };

  // ---------- 界面 ----------
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  // rows: {type:'slider',label,min,max,step,value,fmt,on} | {type:'toggle',label,value,on} | {type:'button',label,on} | {type:'select',label,options,value,on}
  function panel(host, title, rows) {
    var box = el('div', 'ss-panel');
    if (title) box.appendChild(el('div', 'ss-title', title));
    var api = { el: box, sync: function () {} };
    rows.forEach(function (r) {
      var row = el('label', 'ss-row');
      if (r.type === 'slider') {
        row.appendChild(el('span', 'ss-lab', r.label));
        var inp = el('input'); inp.type = 'range'; inp.min = r.min; inp.max = r.max; inp.step = r.step || 1; inp.value = r.value;
        var out = el('span', 'ss-val', r.fmt ? r.fmt(r.value) : String(r.value));
        inp.addEventListener('input', function () { var v = parseFloat(inp.value); out.textContent = r.fmt ? r.fmt(v) : String(v); r.on(v); });
        row.appendChild(inp); row.appendChild(out);
        api[r.id || r.label] = { set: function (v) { inp.value = v; out.textContent = r.fmt ? r.fmt(v) : String(v); } };
      } else if (r.type === 'toggle') {
        row.appendChild(el('span', 'ss-lab', r.label));
        var cb = el('input'); cb.type = 'checkbox'; cb.checked = !!r.value;
        cb.addEventListener('change', function () { r.on(cb.checked); });
        row.appendChild(cb);
        api[r.id || r.label] = { set: function (v) { cb.checked = !!v; } };
      } else if (r.type === 'button') {
        var b = el('button', 'ss-btn', r.label); b.type = 'button';
        b.addEventListener('click', function () { r.on(b); });
        row.appendChild(b);
        api[r.id || r.label] = { el: b };
      } else if (r.type === 'select') {
        row.appendChild(el('span', 'ss-lab', r.label));
        var sel = el('select');
        r.options.forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0]; sel.appendChild(op); });
        sel.value = r.value;
        sel.addEventListener('change', function () { r.on(sel.value); });
        row.appendChild(sel);
        api[r.id || r.label] = { set: function (v) { sel.value = v; } };
      } else if (r.type === 'text') {
        row.appendChild(el('span', 'ss-note', r.label));
      }
      box.appendChild(row);
    });
    host.appendChild(box);
    return api;
  }
  // 通用控件：自转 / 时间 / 俯仰 / 切片扫描 / 爆炸 / 描边
  function commonControls(st, host, extra) {
    var rows = [
      { type: 'toggle', id: 'spin', label: '自转', value: st.spin !== 0, on: function (v) { st.spin = v ? (st.spin || 0.6) : 0; } },
      { type: 'slider', id: 'time', label: '时间', min: 0, max: 100, step: 1, value: Math.round(st.time * 100), fmt: function (v) { return v < 25 ? '白天' : v < 72 ? '黄昏' : '夜晚'; }, on: function (v) { st.time = v / 100; } },
      { type: 'slider', id: 'elev', label: '俯仰', min: 12, max: 90, step: 1, value: Math.round(st.cam.elev / DEG), fmt: function (v) { return v + '°'; }, on: function (v) { st.cam.elev = v * DEG; } },
      { type: 'slider', id: 'scan', label: '切片扫描', min: 0, max: 100, step: 1, value: 100, fmt: function (v) { return v + '%'; }, on: function (v) { st.scan = v / 100; } },
      { type: 'slider', id: 'explode', label: '爆炸视图', min: 0, max: 300, step: 5, value: 0, fmt: function (v) { return (v / 100).toFixed(2) + '×'; }, on: function (v) { st.explode = v / 100; } },
      { type: 'toggle', id: 'outline', label: '描边', value: st.outline, on: function (v) { st.outline = v; } }
    ];
    if (extra) rows = rows.concat(extra);
    return panel(host, '叠层控制台', rows);
  }
  // 拖拽旋转 / 滚轮缩放 / 键盘
  function bindInput(st, canvas, keys) {
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, yaw: st.cam.yaw, elev: st.cam.elev }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      st.cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.012;
      st.cam.elev = clamp(drag.elev + (e.clientY - drag.y) * 0.008, 12 * DEG, 90 * DEG);
    });
    var up = function () { drag = null; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    if (keys !== false) {
      var down = {};
      window.addEventListener('keydown', function (e) {
        if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
        down[e.key.toLowerCase()] = true;
        if (keys && keys.onKey) keys.onKey(e.key.toLowerCase(), e);
      });
      window.addEventListener('keyup', function (e) { down[e.key.toLowerCase()] = false; });
      st.keys = down;
    }
  }
  // 主循环 + 截图测试接口
  function loop(st, update) {
    var last = performance.now();
    st.keys = st.keys || {};
    function tick(now) {
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      st.frame(dt, update);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    global.__stage = st;
    // 截图测试接口：每次 set 都从未经修改的初始状态出发（各键互相独立），再套用传入的键
    var init = { yaw: st.cam.yaw / DEG, elev: st.cam.elev / DEG, time: st.time, scan: st.scan, explode: st.explode, spin: st.spin, outline: st.outline };
    global.__ss = {
      ready: true,
      set: function (o) {
        st.cam.yaw = init.yaw * DEG; st.cam.elev = init.elev * DEG; st.time = init.time; st.scan = init.scan; st.explode = init.explode; st.spin = init.spin; st.outline = init.outline;
        st.frozen = false;
        if (o.yaw !== undefined) st.cam.yaw = o.yaw * DEG;
        if (o.elev !== undefined) st.cam.elev = o.elev * DEG;
        if (o.time !== undefined) st.time = o.time;
        if (o.scan !== undefined) st.scan = o.scan;
        if (o.explode !== undefined) st.explode = o.explode;
        if (o.spin !== undefined) st.spin = o.spin;
        if (o.t !== undefined) { st.t = o.t; st.frozen = true; }
        if (o.frozen !== undefined) st.frozen = o.frozen;
        if (o.outline !== undefined) st.outline = o.outline;
        if (st.onTest) st.onTest(o);
        st.frame(0, update);
        var b = st.bbox();
        return { w: st.w, h: st.h, bbox: b, t: st.t };
      }
    };
  }
  // 整数倍放大显示（CSS 像素），保证像素颗粒一致
  function fit(st, canvas, maxScale) {
    var dpr = global.devicePixelRatio || 1;
    var availW = (canvas.parentElement ? canvas.parentElement.clientWidth : global.innerWidth) - 8;
    var availH = (canvas.parentElement ? canvas.parentElement.clientHeight : global.innerHeight) - 8;
    var s = Math.max(1, Math.floor(Math.min(availW / st.w, availH / st.h)));
    if (maxScale) s = Math.min(s, maxScale);
    // 非整数 DPR（如 1.25 / 1.5）时让 s*dpr 也是整数，避免像素颗粒粗细不一
    var frac = dpr - Math.floor(dpr), mult = frac > 0.01 ? Math.round(1 / frac) : 1;
    if (mult > 1) s = Math.max(1, s - (s % mult));
    canvas.style.width = st.w * s + 'px'; canvas.style.height = st.h * s + 'px';
    return s;
  }
  function download(canvas, name) {
    var a = document.createElement('a');
    a.download = name; a.href = canvas.toDataURL('image/png');
    document.body.appendChild(a); a.click(); a.remove();
  }
  // 16 向（或任意向数）精灵表：每个格子是 1× 美术像素的成品（含描边）
  function bakeSheet(st, dirs, cellW, cellH, ox, oy) {
    var c = document.createElement('canvas');
    c.width = cellW * dirs; c.height = cellH;
    var g = c.getContext('2d'), yaw0 = st.cam.yaw, spin0 = st.spin, frozen = st.frozen;
    st.spin = 0; st.frozen = true;
    var img = g.createImageData(cellW, cellH), d32 = new Uint32Array(img.data.buffer);
    for (var i = 0; i < dirs; i++) {
      st.cam.yaw = (i / dirs) * TAU;
      st.render();
      d32.fill(0);
      for (var y = 0; y < cellH; y++) for (var x = 0; x < cellW; x++) {
        var sx = x + (ox === undefined ? st.cam.cx : ox), sy = y + (oy === undefined ? st.cam.cy : oy);
        if (sx >= 0 && sy >= 0 && sx < st.w && sy < st.h) d32[y * cellW + x] = st.col[sy * st.w + sx];
      }
      g.putImageData(img, i * cellW, 0);
    }
    st.cam.yaw = yaw0; st.spin = spin0; st.frozen = frozen; st.render();
    return c;
  }

  global.SS = {
    Vol: Vol, Node: Node, Stage: Stage, Particles: Particles, P: P,
    clamp: clamp, lerp: lerp, smooth: smooth, easeOut: easeOut, easeBack: easeBack, hash3: hash3, hash2: hash2, bayer: bayer,
    rgb: rgb, mix: mix, mul: mul, pack: pack, packC: packC, env: env, DEG: DEG, TAU: TAU, PI: PI,
    panel: panel, commonControls: commonControls, bindInput: bindInput, loop: loop, fit: fit, download: download, bakeSheet: bakeSheet,
    // 《铁巷》渲染扩展（src/gfx.js）要用到内部函数；上一项目的页面不依赖这个字段
    _: { rasterSlice: rasterSlice, rasterSolid: rasterSolid, shadeVox: shadeVox, IDENT: IDENT, ZERO: ZERO, Z_EPS: Z_EPS }
  };
})(window);
