// High-resolution Museum-Grade Typographic Card Exporter
// Renders direct to HTML5 Canvas for wallpaper/story download and clipboard copy.

export async function exportCardAsImage(item, theme = 'dark', format = 'story') {
  if (!item || typeof window === 'undefined') return false;

  await document.fonts?.ready;

  const isStory = format === 'story';
  const width = isStory ? 1080 : 1200;
  const height = isStory ? 1920 : 1200;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const isDark = theme === 'dark';
  const isPaprika = theme === 'paprika';
  const bg = isDark ? '#131518' : isPaprika ? '#932817' : '#f7f7f8';
  const textColor = isDark ? '#EDE7DD' : isPaprika ? '#fffdfa' : '#09090b';
  const mutedColor = isDark ? '#9B958C' : isPaprika ? 'rgba(255, 245, 238, 0.75)' : '#71717a';
  const accentColor = isDark ? '#CFA861' : isPaprika ? '#fffdfa' : '#09090b';
  const hairlineColor = isDark 
    ? 'rgba(207, 168, 97, 0.35)' 
    : isPaprika 
      ? 'rgba(255, 255, 255, 0.35)' 
      : 'rgba(0, 0, 0, 0.12)';

  // 1. Solid Matte Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient slate spotlight for Midnight Slate theme
  if (isDark) {
    const grad = ctx.createRadialGradient(
      width / 2, height * 0.35, Math.min(width, height) * 0.1,
      width / 2, height * 0.5, Math.max(width, height) * 0.75
    );
    grad.addColorStop(0, 'rgba(34, 38, 45, 0.55)');
    grad.addColorStop(1, 'rgba(13, 15, 18, 0.4)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Subtle Micro Grid
  ctx.fillStyle = isDark 
    ? 'rgba(237, 231, 221, 0.04)' 
    : isPaprika 
      ? 'rgba(255, 255, 255, 0.05)' 
      : 'rgba(0, 0, 0, 0.025)';
  const gridStep = 40;
  for (let x = 0; x < width; x += gridStep) {
    for (let y = 0; y < height; y += gridStep) {
      ctx.beginPath();
      ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Architectural Corner Marks
  const pad = 80;
  const markSize = 24;
  ctx.strokeStyle = hairlineColor;
  ctx.lineWidth = 1.5;

  // Top Left
  ctx.beginPath();
  ctx.moveTo(pad, pad + markSize);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + markSize, pad);
  ctx.stroke();

  // Top Right
  ctx.beginPath();
  ctx.moveTo(width - pad - markSize, pad);
  ctx.lineTo(width - pad, pad);
  ctx.lineTo(width - pad, pad + markSize);
  ctx.stroke();

  // Bottom Left
  ctx.beginPath();
  ctx.moveTo(pad, height - pad - markSize);
  ctx.lineTo(pad, height - pad);
  ctx.lineTo(pad + markSize, height - pad);
  ctx.stroke();

  // Bottom Right
  ctx.beginPath();
  ctx.moveTo(width - pad - markSize, height - pad);
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(width - pad, height - pad - markSize);
  ctx.stroke();

  // 4. Top Monogram
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const isGeeta = item.id?.startsWith('geeta');
  ctx.font = isGeeta ? 'bold 64px "Noto Serif Devanagari", serif' : 'bold 54px Cinzel, serif';
  ctx.fillStyle = isGeeta && isDark ? '#CFA861' : accentColor;
  const monogram = isGeeta
    ? 'ॐ'
    : item.id?.startsWith('prophet')
      ? '🕊'
      : item.id?.startsWith('artofwar')
      ? '⚔'
      : item.id?.startsWith('dhammapada')
        ? '☸'
        : item.id?.startsWith('tao')
          ? '☯'
          : item.id?.startsWith('seneca')
            ? 'Σ'
            : item.id?.startsWith('enchiridion')
              ? 'Ξ'
              : item.bookRoman
                ? 'XII'
                : 'Ω';
  ctx.fillText(monogram, width / 2, isStory ? 240 : 160);

  // 5. Meditation Number & Discipline
  ctx.font = isGeeta ? '500 22px "Noto Serif Devanagari", monospace' : '500 20px monospace';
  ctx.fillStyle = isPaprika ? '#fffdfa' : mutedColor;
  const numStr = isGeeta
    ? `श्रीमद्भगवद्गीता • अध्याय ${item.chapter} • श्लोक ${item.shlokaDevanagari || item.section}  •  ${item.theme || 'योग'}`
    : item.id?.startsWith('prophet')
      ? `THE PROPHET • DISCOURSE ${item.sectionRoman}  •  ${(item.theme || 'SPIRIT').toUpperCase()}`
      : item.id?.startsWith('artofwar')
      ? `ART OF WAR • CH. ${item.bookRoman?.replace('CH. ', '')} • §${item.sectionRoman}  •  ${(item.theme || 'STRATEGY').toUpperCase()}`
      : item.id?.startsWith('dhammapada')
        ? `DHAMMAPADA • VERSE ${item.sectionRoman}  •  ${(item.theme || 'DHARMA').toUpperCase()}`
      : item.id?.startsWith('tao')
        ? `TAO TE CHING • CH. ${item.sectionRoman}  •  ${(item.theme || 'THE WAY').toUpperCase()}`
        : item.id?.startsWith('seneca')
          ? `EPISTULAE • LETTER ${item.sectionRoman}  •  ${(item.theme || 'EPISTLE').toUpperCase()}`
          : item.id?.startsWith('enchiridion')
            ? `ENCHIRIDION • §${item.sectionRoman}  •  ${(item.theme || 'AXIOM').toUpperCase()}`
            : item.bookRoman 
              ? `${item.bookRoman} • §${item.sectionRoman}  •  ${(item.theme || 'MEDITATIONS').toUpperCase()}`
              : `NO. ${String(item.num).padStart(3, '0')}  •  ${(item.theme || 'PRINCIPLE').toUpperCase()}`;
  ctx.fillText(numStr, width / 2, isStory ? 340 : 250);

  ctx.font = '500 16px monospace';
  ctx.fillStyle = mutedColor;
  ctx.fillText((item.discipline || '').toUpperCase(), width / 2, isStory ? 380 : 290);

  // Hairline Divider
  const divY = isStory ? 430 : 330;
  ctx.strokeStyle = hairlineColor;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 50, divY);
  ctx.lineTo(width / 2 + 50, divY);
  ctx.stroke();

  // 6. Title
  ctx.font = isGeeta ? 'bold 36px "Noto Serif Devanagari", serif' : 'bold 36px Cinzel, serif';
  ctx.fillStyle = textColor;
  const titleY = isStory ? 520 : 400;
  ctx.fillText(item.title.toUpperCase(), width / 2, titleY);

  // 7. Ancient Quote (Wrapped paragraphs in Cormorant Garamond or Noto Serif Devanagari)
  const maxQuoteWidth = width - (isStory ? 240 : 200);
  const quoteFontSize = isStory ? 38 : 34;
  ctx.font = isGeeta
    ? `normal 500 ${quoteFontSize}px 'Noto Serif Devanagari', serif`
    : `italic 400 ${quoteFontSize}px 'Cormorant Garamond', Georgia, serif`;
  ctx.fillStyle = textColor;

  const quoteText = `“${item.quote}”`;
  const words = quoteText.split(' ');
  const lines = [];
  let currentLine = words[0];

  for (let i = 1; i < words.length; i++) {
    const testLine = `${currentLine} ${words[i]}`;
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxQuoteWidth) {
      lines.push(currentLine);
      currentLine = words[i];
    } else {
      currentLine = testLine;
    }
  }
  lines.push(currentLine);

  const lineHeight = quoteFontSize * 1.5;
  const quoteTotalHeight = lines.length * lineHeight;
  const quoteStartY = isStory 
    ? (height / 2 - quoteTotalHeight / 2) + 40
    : 490;

  lines.forEach((line, index) => {
    ctx.fillText(line, width / 2, quoteStartY + index * lineHeight);
  });

  // 8. Author & Source
  const authorY = quoteStartY + quoteTotalHeight + 60;
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillStyle = textColor;
  ctx.fillText(item.author.toUpperCase(), width / 2, authorY);

  if (item.source) {
    ctx.font = '400 17px Inter, sans-serif';
    ctx.fillStyle = mutedColor;
    ctx.fillText(item.source, width / 2, authorY + 36);
  }

  // 9. Bottom Wordmark
  ctx.font = '500 14px monospace';
  ctx.fillStyle = mutedColor;
  ctx.fillText('PURE STOIC MEDITATIONS', width / 2, height - (isStory ? 140 : 100));

  // 10. Generate Download & Clipboard Copy
  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        resolve(false);
        return;
      }

      // Try copy to clipboard if supported
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        try {
          const item = new ClipboardItem({ 'image/png': blob });
          navigator.clipboard.write([item]).catch(() => {});
        } catch {}
      }

      // Trigger download
      const link = document.createElement('a');
      link.download = `omega-meditation-${String(item.num).padStart(3, '0')}.png`;
      link.href = URL.createObjectURL(blob);
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
      resolve(true);
    }, 'image/png');
  });
}
