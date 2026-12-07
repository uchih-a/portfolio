import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, FileCode } from 'lucide-react';
import { achievementRows } from '../../../data/achievements';
import { buildAchievementsSource, tokenizeLine } from '../../../lib/achievementsSource';

/** Copies text; falls back to a hidden textarea on non-secure contexts. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * The Journey section's "Code" view: the certificates and achievements
 * rendered as ONE typed TypeScript object (`achievements.ts`) inside an
 * editor window — title bar with three dots, the file tab and a small
 * Copy button; line numbers in a muted gutter; syntax colouring from a
 * tiny tokenizer (no dependency). The source is built from
 * `achievementRows` on every render, so it can never drift from the
 * cards. Scrolls vertically (capped at ~520px) and horizontally for
 * long lines on narrow screens.
 */
export default function AchievementsCode() {
  const source = useMemo(() => buildAchievementsSource(achievementRows), []);
  const lines = useMemo(() => source.split('\n').map(tokenizeLine), [source]);

  const [copied, setCopied] = useState(false);
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    if (!(await copyText(source))) return;
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="code-window">
      <div className="code-bar">
        <span className="code-dots" aria-hidden="true">
          <span className="code-dot code-dot--r" />
          <span className="code-dot code-dot--y" />
          <span className="code-dot code-dot--g" />
        </span>
        <span className="code-tab">
          <FileCode size={13} strokeWidth={1.75} aria-hidden="true" />
          achievements.ts
        </span>
        <button
          type="button"
          className="code-copy"
          data-copied={copied ? 'true' : 'false'}
          onClick={onCopy}
        >
          {copied ? (
            <Check size={14} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Copy size={14} strokeWidth={1.75} aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div
        className="code-scroll"
        tabIndex={0}
        role="region"
        aria-label="achievements.ts source"
      >
        <pre className="code-pre">
          <code>
            {lines.map((tokens, i) => (
              <span className="code-line" key={i}>
                <span className="code-ln" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="code-src">
                  {tokens.map((token, j) =>
                    token.type === 'plain' ? (
                      token.text
                    ) : (
                      <span key={j} className={`tok-${token.type}`}>
                        {token.text}
                      </span>
                    ),
                  )}
                </span>
              </span>
            ))}
          </code>
        </pre>
        <span className="sr-only" aria-live="polite">
          {copied ? 'Copied to clipboard' : ''}
        </span>
      </div>
    </div>
  );
}
