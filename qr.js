/**
 * Compact Pure-JS QR Code Generator (Model 2, Byte Mode, ECC Level L, Versions 1-10)
 * Works 100% offline / LAN with zero external dependencies.
 */
(function (global) {
  // Capacities (data codewords) and ECC codewords per block for Versions 1..10 (Level L)
  // [version, size, totalDataCW, ecPerBlock, numBlocksGroup1, dataPerBlockG1, numBlocksGroup2, dataPerBlockG2, alignCenters]
  const VERSIONS = [
    null,
    [1, 21, 19, 7, 1, 19, 0, 0, []],
    [2, 25, 34, 10, 1, 34, 0, 0, [6, 18]],
    [3, 29, 55, 15, 1, 55, 0, 0, [6, 22]],
    [4, 33, 80, 20, 1, 80, 0, 0, [6, 26]],
    [5, 37, 108, 26, 1, 108, 0, 0, [6, 30]],
    [6, 41, 136, 18, 2, 68, 0, 0, [6, 34]],
    [7, 45, 156, 20, 2, 78, 0, 0, [6, 22, 38]],
    [8, 49, 194, 24, 2, 97, 0, 0, [6, 24, 42]],
    [9, 53, 232, 30, 2, 116, 0, 0, [6, 26, 46]],
    [10, 57, 274, 18, 2, 68, 2, 69, [6, 28, 50]]
  ];

  // GF(256) tables (primitive poly 0x11d)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  function encodeData(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    for (; ver <= 10; ver++) {
      const capBytes = VERSIONS[ver][2];
      const lenBits = ver <= 9 ? 8 : 16;
      const totalBits = 4 + lenBits + bytes.length * 8;
      if (Math.ceil(totalBits / 8) <= capBytes) break;
    }
    if (ver > 10) return null;

    const spec = VERSIONS[ver];
    const totalDataCW = spec[2];
    const bits = [];
    const pushBits = (val, count) => {
      for (let i = count - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };

    // Byte mode indicator (0100)
    pushBits(0b0100, 4);
    pushBits(bytes.length, ver <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);

    // Terminator + pad to byte boundary
    const maxBits = totalDataCW * 8;
    const term = Math.min(4, maxBits - bits.length);
    pushBits(0, term);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCW = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCW.push(b);
    }
    const padBytes = [0xec, 0x11];
    let p = 0;
    while (dataCW.length < totalDataCW) {
      dataCW.push(padBytes[p % 2]);
      p++;
    }

    // Split into blocks & interleave
    const ecPerBlock = spec[3];
    const blocks = [];
    const ecBlocks = [];
    let offset = 0;
    const addBlocks = (count, len) => {
      for (let i = 0; i < count; i++) {
        const slice = dataCW.slice(offset, offset + len);
        offset += len;
        blocks.push(slice);
        ecBlocks.push(Array.from(rsEncode(slice, ecPerBlock)));
      }
    };
    addBlocks(spec[4], spec[5]);
    addBlocks(spec[6], spec[7]);

    const finalCW = [];
    const maxDataLen = Math.max(...blocks.map((b) => b.length));
    for (let i = 0; i < maxDataLen; i++) {
      for (const b of blocks) if (i < b.length) finalCW.push(b[i]);
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (const eb of ecBlocks) finalCW.push(eb[i]);
    }

    return { ver, size: spec[1], align: spec[8], codewords: finalCW };
  }

  function buildMatrix(encoded) {
    const { ver, size, align, codewords } = encoded;
    // -1 = empty, 0 = light, 1 = dark
    const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, dark) => {
      if (r < 0 || c < 0 || r >= size || c >= size) return;
      mat[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    };

    const drawFinder = (tr, tc) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr;
          const c = tc + dc;
          if (r < 0 || c < 0 || r >= size || c >= size) continue;
          const dark =
            dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6 &&
            (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setFunc(r, c, dark);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment patterns
    for (let i = 0; i < align.length; i++) {
      for (let j = 0; j < align.length; j++) {
        const cr = align[i];
        const cc = align[j];
        if ((cr <= 8 && cc <= 8) || (cr <= 8 && cc >= size - 9) || (cr >= size - 9 && cc <= 8)) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(cr + dr, cc + dc, dark);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!isFunc[6][i]) setFunc(6, i, i % 2 === 0);
      if (!isFunc[i][6]) setFunc(i, 6, i % 2 === 0);
    }

    // Dark module & reserve format info
    setFunc(size - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) setFunc(8, i, false);
      if (!isFunc[i][8]) setFunc(i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      if (!isFunc[8][size - 1 - i]) setFunc(8, size - 1 - i, false);
      if (!isFunc[size - 1 - i][8]) setFunc(size - 1 - i, 8, false);
    }

    // Version info for v >= 7
    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
      const bits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((bits >>> i) & 1) === 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    // Place data bits in zig-zag
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const upward = ((right + 1) & 2) === 0;
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (isFunc[r][c]) continue;
          let dark = false;
          if (bitIdx < totalBits) {
            dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
            bitIdx++;
          }
          // Apply mask pattern 0: (r + c) % 2 === 0
          if ((r + c) % 2 === 0) dark = !dark;
          mat[r][c] = dark ? 1 : 0;
        }
      }
    }

    // Format info for ECC Level L (01) + Mask 0 (000) -> 5-bit data = 01000 (8)
    // BCH(15,5) + XOR 0x5412 => 0x77c4 (111011111000100)
    // Copy 1: top-left around finder (MSB bit 14 at (8,0) .. LSB bit 0 at (0,8))
    const formatBits = 0x77c4;
    for (let i = 0; i <= 5; i++) mat[8][i] = (formatBits >>> (14 - i)) & 1;
    mat[8][7] = (formatBits >>> 8) & 1;
    mat[8][8] = (formatBits >>> 7) & 1;
    mat[7][8] = (formatBits >>> 6) & 1;
    for (let i = 9; i < 15; i++) mat[14 - i][8] = (formatBits >>> (14 - i)) & 1;

    // Copy 2: bottom-left (bits 14..8 at (size-1,8)..(size-7,8)) & top-right (bits 7..0 at (8,size-8)..(8,size-1))
    for (let i = 0; i < 7; i++) mat[size - 1 - i][8] = (formatBits >>> (14 - i)) & 1;
    for (let i = 0; i < 8; i++) mat[8][size - 8 + i] = (formatBits >>> (7 - i)) & 1;
    mat[size - 8][8] = 1;

    return mat;
  }

  function drawToCanvas(canvas, text, opts = {}) {
    if (!canvas || !text) return false;
    const encoded = encodeData(String(text));
    if (!encoded) return false;
    const mat = buildMatrix(encoded);
    const size = mat.length;
    const quiet = opts.quiet !== undefined ? opts.quiet : 3;
    const px = opts.size || 220;
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    const bg = opts.bg || '#f6efe2';
    const fg = opts.fg || '#081122';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, px, px);

    const cell = px / (size + quiet * 2);
    ctx.fillStyle = fg;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c] === 1) {
          const x = Math.floor((c + quiet) * cell);
          const y = Math.floor((r + quiet) * cell);
          const w = Math.ceil((c + quiet + 1) * cell) - x;
          const h = Math.ceil((r + quiet + 1) * cell) - y;
          ctx.fillRect(x, y, w, h);
        }
      }
    }
    return true;
  }

  global.SimpleQR = { drawToCanvas };
})(window);
