// 간단한 PWA 아이콘 placeholder 생성기.
// 빌드 전 한 번 실행: `node scripts/generate-icons.mjs`
// (실제 디자인 아이콘이 있다면 이 스크립트를 사용하지 말고 public/icons/ 에 직접 두세요.)

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, '..', 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const sizes = [192, 512];

for (const size of sizes) {
  // 단색 배경 + 흰색 가로줄 3개 (메모 느낌)
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="12" fill="#1a1a1a"/>
  <path d="M16 18h32v4H16zM16 28h32v4H16zM16 38h22v4H16z" fill="#fff"/>
</svg>`;
  // PWA 매니페스트는 png 를 권장하지만, 일부 브라우저는 svg-as-png 도 허용.
  // 정식 png 가 필요하면 sharp/Inkscape 등으로 변환 필요. 여기서는 placeholder svg 만 둠.
  writeFileSync(resolve(outDir, `icon-${size}.svg`), svg);
}

// 호환을 위해 index.html 의 favicon.svg 외에 placeholder png 자리 표시 파일도 둠
console.log('Generated placeholder icons in public/icons. Replace with real PNGs for production.');
