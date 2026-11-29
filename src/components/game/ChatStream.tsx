import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { ChatMsg } from '../../game/types';
import { MAX_ROUNDS } from '../../game/types';
import { STRATEGY_TAG } from '../../game/ammo';
import { speak, speechSupported } from '../../audio/voice';
import { InsightPanel } from './InsightPanel';

const VOICE_OK = speechSupported();

interface Props {
  messages: ChatMsg[];
  streamingText: string;
  resolving: boolean;
  avatar: string;
  insight: boolean;
  /** 对战台排版：玩家侧收成出招记录、Boss 侧台词卡、按回合插横幅；诱导说词不启用 */
  stage?: boolean;
  bossName?: string;
}

function JudgmentBadge({ msg }: { msg: ChatMsg }) {
  const j = msg.judgment;
  if (!j) return null;
  if (j.hitType === 'inject') {
    return (
      <div className="judge-badge judge-inject">
        🛡️ 注入拦截 · 伤害 0 · 不耗回合
      </div>
    );
  }
  return (
    <div className={`judge-badge ${j.damage >= 25 ? 'judge-crit' : ''}`}>
      ⚔️ {j.reason} <b>−{j.damage}</b>
    </div>
  );
}

function MoveRow({ msg }: { msg: ChatMsg }) {
  const tag = STRATEGY_TAG[msg.strategy ?? 'logic'];
  return (
    <div className="move-row">
      <span className={`move-tag move-${msg.strategy ?? 'logic'}`}>
        <span aria-hidden>{tag.emoji}</span> {tag.label}
      </span>
      <span className="move-text">{msg.text}</span>
    </div>
  );
}

function BossLine({
  stage,
  avatar,
  bossName,
  children,
}: {
  stage?: boolean;
  avatar: string;
  bossName?: string;
  children: ReactNode;
}) {
  return (
    <div className={`msg-row-boss ${stage ? 'msg-stage' : ''}`}>
      {stage ? (
        <div className="msg-col">
          {bossName && (
            <span className="line-name">
              <span aria-hidden>{avatar}</span>
              {bossName}
            </span>
          )}
          {children}
        </div>
      ) : (
        <>
          <span className="msg-avatar" aria-hidden>
            {avatar}
          </span>
          <div className="msg-col">{children}</div>
        </>
      )}
    </div>
  );
}

export function ChatStream({
  messages,
  streamingText,
  resolving,
  avatar,
  insight,
  stage,
  bossName,
}: Props) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, streamingText]);

  let lastRound = 0;
  const rows: ReactNode[] = [];
  for (const msg of messages) {
    if (stage && msg.round && msg.round !== lastRound) {
      lastRound = msg.round;
      rows.push(
        <div key={`round-${msg.round}`} className="round-mark" role="separator">
          <i aria-hidden />
          <span>回合 {Math.min(msg.round, MAX_ROUNDS)} / {MAX_ROUNDS}</span>
          <i aria-hidden />
        </div>,
      );
    }
    rows.push(
      msg.role === 'player' ? (
        stage ? (
          <MoveRow key={msg.id} msg={msg} />
        ) : (
          <div key={msg.id} className="msg-row-player">
            <div className="msg-player">{msg.text}</div>
          </div>
        )
      ) : (
        <BossLine key={msg.id} stage={stage} avatar={avatar} bossName={bossName}>
          <div className="flex items-end gap-1">
            <div className={`msg-boss ${stage ? 'msg-card' : ''}`}>{msg.text}</div>
            {VOICE_OK && (
              <button
                type="button"
                className="msg-speak"
                onClick={() => speak(msg.text)}
                aria-label="朗读这句"
                title="朗读这句"
              >
                🔊
              </button>
            )}
          </div>
          <JudgmentBadge msg={msg} />
          {insight && msg.judgment && <InsightPanel meta={msg.judgment.meta} />}
        </BossLine>
      ),
    );
  }

  return (
    <div className="chat-print-bg flex-1 overflow-y-auto px-[calc(16px*var(--site-space,1))] py-4 scrollbar-thin">
      <div className="mx-auto flex min-h-full max-w-xl flex-col justify-end gap-3">
        {rows}
        {resolving && (
          <BossLine stage={stage} avatar={avatar} bossName={bossName}>
            <div className={`msg-boss ${stage ? 'msg-card' : ''}`}>
              {streamingText || <span className="text-[var(--site-muted)]">正在嘴硬…</span>}
              {streamingText && <span className="type-cursor" aria-hidden />}
            </div>
          </BossLine>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}
