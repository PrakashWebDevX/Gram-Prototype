// Pure JS QR Code Generator (Version 3-L, 29x29, Byte mode, up to 53 ASCII chars)
window.QRGen = (function() {
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGenerator(ecLen) {
    let g = [1];
    for (let i = 0; i < ecLen; i++) {
      const next = new Array(g.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], factor);
      }
      g = next;
    }
    return g;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGenerator(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return Array.from(res.slice(data.length));
  }

  // Format info for Mask 0, ECC Level L (01): 15-bit BCH = 0x77C4
  const FORMAT_L_MASK0 = 0x77C4;

  function makeMatrix(text) {
    const size = 29; // Version 3
    const dataCap = 55;
    const ecLen = 15;
    const bytes = [];
    for (let i = 0; i < text.length && bytes.length < 53; i++) {
      bytes.push(text.charCodeAt(i) & 0xff);
    }

    // Build bit stream: Mode 0100 (byte), 8-bit length, payload, terminator, pad
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    bytes.forEach(b => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCap * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
      codewords.push(byte);
    }
    const pads = [0xec, 0x11];
    let pIdx = 0;
    while (codewords.length < dataCap) {
      codewords.push(pads[pIdx % 2]);
      pIdx++;
    }
    const ec = rsEncode(codewords, ecLen);
    const allBytes = codewords.concat(ec);

    const mod = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const fixed = Array.from({ length: size }, () => new Uint8Array(size));

    function setMod(r, c, val, isFixed = true) {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        mod[r][c] = val ? 1 : 0;
        if (isFixed) fixed[r][c] = 1;
      }
    }

    function placeFinder(top, left) {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = top + r, cc = left + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const inBox = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setMod(rr, cc, inBox && (border || center));
        }
      }
    }

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // Alignment pattern at (22, 22) for Version 3
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const on = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        setMod(22 + r, 22 + c, on);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }

    // Dark module
    setMod(size - 8, 8, 1);

    // Format information placeholders (L + Mask 0)
    for (let i = 0; i < 15; i++) {
      const bit = (FORMAT_L_MASK0 >> i) & 1;
      if (i < 6) setMod(i, 8, bit);
      else if (i < 8) setMod(i + 1, 8, bit);
      else setMod(size - 15 + i, 8, bit);

      if (i < 8) setMod(8, size - 1 - i, bit);
      else if (i < 9) setMod(8, 15 - i, bit);
      else setMod(8, 14 - i, bit);
    }

    // Place data bits in zig-zag with Mask 0: (r + c) % 2 === 0
    let bitIdx = 0;
    const totalBits = allBytes.length * 8;
    let dir = -1;
    for (let right = size - 1; right > 0; right -= 2) {
      if (right === 6) right--;
      for (let step = 0; step < size; step++) {
        const r = dir === -1 ? size - 1 - step : step;
        for (let colOff = 0; colOff < 2; colOff++) {
          const c = right - colOff;
          if (fixed[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (allBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          if ((r + c) % 2 === 0) bit ^= 1; // Mask 0
          setMod(r, c, bit, false);
        }
      }
      dir = -dir;
    }

    return mod;
  }

  function renderSVG(text, pxSize = 180) {
    const matrix = makeMatrix(text);
    const n = matrix.length;
    const quiet = 2;
    const total = n + quiet * 2;
    let rects = '';
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c] === 1) {
          rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" fill="#0F2A4A"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${pxSize}" height="${pxSize}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${window.Helpers.esc(text)}">
      <rect width="${total}" height="${total}" fill="#FFFFFF"/>
      ${rects}
    </svg>`;
  }

  return { renderSVG };
})();
