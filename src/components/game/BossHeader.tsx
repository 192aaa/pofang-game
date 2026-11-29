import type { BossConfig } from '../../game/persona';
import { BOSSES } from '../../game/persona';
import type { BossId } from '../../game/types';
import { MAX_ROUNDS } from '../../game/types';
import { ENGINE_MODE } from '../../engine';
import { HpBar } from './HpBar';

interface Props {
  boss: BossConfig;
  hp: number;
  lastDamage: number | null;
  round: number;
  bestDamage: number;
  insight: boolean;
  onToggleInsight: () => void;
  onSelectBoss: (id: BossId) => void;
  onCreateBoss: () => void;
  voiceOn: boolean;
  voiceAvailable: boolean;
  onToggleVoice: () => void;
  sfxOn: boolean;
  sfxAvailable: boolean;
  onToggleSfx: () => void;
}

export function BossHeader({
  boss,
  hp,
  lastDamage,
  round,
  bestDamage,
  insight,
  onToggleInsight,
  onSelectBoss,
  onCreateBoss,
  voiceOn,
  voiceAvailable,
  onToggleVoice,
  sfxOn,
  sfxAvailable,
  onToggleSfx,
}: Props) {
  return (
    <header className="hud-header">
      <div className="masthead" aria-label="作品名称">
        <span className="masthead-title">
          破防吧！<em>同学</em>
        </span>
        <span className="masthead-meta">2026 QODER · LIFEHACK</span>
      </div>
      <div className="hud">
        <div className="hud-you">
          <span className="hud-side">你</span>
          <span className="hud-stat">
            已出 {round} 招{bestDamage > 0 ? ` · 最狠 −${bestDamage}` : ''}
          </span>
        </div>
        <div className="hud-vs" aria-hidden>
          <b>对战</b>
          <span>
            回合 {Math.min(round + 1, MAX_ROUNDS)} / {MAX_ROUNDS}
          </span>
        </div>
        <div className="hud-boss">
          <div className="hud-boss-line">
            <span className="hud-tag">{boss.title}</span>
            <h1 className="hud-name">{boss.name}</h1>
            <span className="boss-avatar sm" aria-hidden>
              {boss.avatar}
            </span>
          </div>
          <p className="hud-claim">「{boss.claim}」</p>
        </div>
      </div>

      <div className="hud-tools">
        {ENGINE_MODE === 'mock' && (
          <span className="hud-demo">演示引擎</span>
        )}
        <a
          className="insight-toggle no-underline"
          href="?mode=taboo"
          title="换个玩法：诱导说词"
          aria-label="进入诱导说词玩法"
        >
          🎣 诱导说词
        </a>
        {sfxAvailable && (
          <button
            type="button"
            className={`insight-toggle ${sfxOn ? 'insight-on' : ''}`}
            onClick={onToggleSfx}
            aria-pressed={sfxOn}
            aria-label={sfxOn ? '关闭打击音效' : '开启打击音效'}
            title={sfxOn ? '关闭打击音效' : '开启打击音效'}
          >
            {sfxOn ? '🎵' : '🔕'}
          </button>
        )}
        {voiceAvailable && (
          <button
            type="button"
            className={`insight-toggle ${voiceOn ? 'insight-on' : ''}`}
            onClick={onToggleVoice}
            aria-pressed={voiceOn}
            aria-label={voiceOn ? '关闭语音处刑' : '开启语音处刑'}
            title={voiceOn ? '关闭语音处刑' : '开启语音处刑'}
          >
            {voiceOn ? '🔊' : '🔇'}
          </button>
        )}
        <button
          type="button"
          className={`insight-toggle ${insight ? 'insight-on' : ''}`}
          onClick={onToggleInsight}
          aria-pressed={insight}
        >
          👁 透视
        </button>
      </div>

      <div className="boss-switcher" role="tablist" aria-label="选择 Boss">
        {boss.id === 'custom' && (
          <button type="button" role="tab" aria-selected className="boss-chip boss-chip-on">
            <span aria-hidden>{boss.avatar}</span>
            {boss.name}
          </button>
        )}
        {Object.values(BOSSES).map((b) => (
          <button
            key={b.id}
            type="button"
            role="tab"
            aria-selected={b.id === boss.id}
            className={`boss-chip ${b.id === boss.id ? 'boss-chip-on' : ''}`}
            onClick={() => onSelectBoss(b.id as BossId)}
          >
            <span aria-hidden>{b.avatar}</span>
            {b.name}
          </button>
        ))}
        <button type="button" className="boss-chip boss-chip-new" onClick={onCreateBoss}>
          ＋ 造杠精
        </button>
      </div>
      <HpBar hp={hp} lastDamage={lastDamage} />
    </header>
  );
}
