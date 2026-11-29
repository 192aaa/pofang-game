// 战绩卡 Canvas 合成（AC5）。720×920，印刷海报风（米白纸 + 粗黑规线 + 朱红套色）。
export interface CardData {
  victory: boolean;
  rounds: number;
  hpLeft: number;
  bestHit: { text: string; damage: number } | null;
  bossName: string;
  bossClaim: string;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  let line = '';
  for (const ch of text) {
    if (ctx.measureText(line + ch).width > maxWidth) {
      lines.push(line);
      line = ch;
    } else {
      line += ch;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawResultCard(d: CardData): string {
  const W = 720;
  const H = 920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const PAPER = '#f4efe4';
  const SURFACE = '#faf6ee';
  const INK = '#14120f';
  const RED = '#e8402a';
  const MUTE = '#6f675c';

  const font = (size: number, weight = 700) =>
    `${weight} ${size}px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
  const mono = (size: number, weight = 700) =>
    `${weight} ${size}px "Consolas", "Cascadia Mono", ui-monospace, monospace`;

  // 纸底
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);

  // 纸纹：细网点
  ctx.fillStyle = 'rgba(20,18,15,0.05)';
  for (let y = 12; y < H; y += 14) {
    for (let x = 12; x < W; x += 14) ctx.fillRect(x, y, 1, 1);
  }

  // 外框：双线，像印刷品的规矩线
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, W - 68, H - 68);

  // 顶部标签
  ctx.textAlign = 'center';
  ctx.fillStyle = MUTE;
  ctx.font = mono(21);
  ctx.fillText('破防吧！同学 / 对局战报', W / 2, 88);

  // 标题：胜利用朱红，失败用墨黑（印刷只留一个套色）
  ctx.font = font(86, 900);
  ctx.fillStyle = d.victory ? RED : INK;
  ctx.fillText(d.victory ? '破防成功！' : '反被破防…', W / 2, 206);

  // 标题下粗规线
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(150, 238);
  ctx.lineTo(W - 150, 238);
  ctx.stroke();

  ctx.font = font(28);
  ctx.fillStyle = INK;
  ctx.fillText(
    d.victory
      ? `你说服了「${d.bossName}」`
      : `「${d.bossName}」的嘴硬固若金汤`,
    W / 2,
    288,
  );

  // 数据栏：不用色块，改成规线分割的印刷表格
  const panelY = 330;
  const panelH = 140;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(60, panelY, W - 120, panelH);
  ctx.beginPath();
  ctx.moveTo(W / 2, panelY);
  ctx.lineTo(W / 2, panelY + panelH);
  ctx.stroke();

  const col = (W - 120) / 2;
  ctx.font = font(58, 900);
  ctx.fillStyle = INK;
  ctx.fillText(`${d.rounds}`, 60 + col / 2, panelY + 76);
  ctx.fillStyle = d.victory ? RED : INK;
  ctx.fillText(`${d.hpLeft}`, 60 + col + col / 2, panelY + 76);

  ctx.font = mono(20);
  ctx.fillStyle = MUTE;
  ctx.fillText('消耗回合 / ROUNDS', 60 + col / 2, panelY + 112);
  ctx.fillText('剩余嘴硬值 / HP', 60 + col + col / 2, panelY + 112);

  // 金句框
  const quoteY = 510;
  const quoteH = 262;
  ctx.fillStyle = SURFACE;
  ctx.fillRect(60, quoteY, W - 120, quoteH);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(60, quoteY, W - 120, quoteH);

  // 左侧朱红竖条
  ctx.fillStyle = RED;
  ctx.fillRect(60, quoteY, 8, quoteH);

  ctx.textAlign = 'left';
  ctx.fillStyle = MUTE;
  ctx.font = mono(20);
  ctx.fillText(d.victory ? '致命一击 / FINISHER' : '对方暴论 / CLAIM', 92, quoteY + 48);

  if (d.victory && d.bestHit) {
    ctx.textAlign = 'right';
    ctx.fillStyle = RED;
    ctx.font = font(40, 900);
    ctx.fillText(`−${d.bestHit.damage}`, W - 90, quoteY + 54);
    ctx.textAlign = 'left';
  }

  ctx.fillStyle = INK;
  ctx.font = font(30, 800);
  const quote = d.victory
    ? d.bestHit?.text ?? '兵不血刃，直接躺赢。'
    : `「${d.bossClaim}」`;
  const lines = wrapText(ctx, quote, W - 200).slice(0, 3);
  lines.forEach((l, i) => ctx.fillText(l, 92, quoteY + 104 + i * 44));

  // 底部：双线 + 站点水印（AC5.3）
  const baseY = H - 150;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, baseY);
  ctx.lineTo(W - 60, baseY);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = font(24, 800);
  ctx.fillText('来挑战我的嘴硬同学 → 破防吧！同学', W / 2, baseY + 44);
  ctx.fillStyle = MUTE;
  ctx.font = mono(19);
  ctx.fillText('pofang-game-hf2x9frsjfn.qoder.zone', W / 2, baseY + 80);
  ctx.font = mono(16);
  ctx.fillStyle = MUTE;
  ctx.fillText('2026 QODER · LIFEHACK', W / 2, baseY + 112);

  return canvas.toDataURL('image/png');
}
