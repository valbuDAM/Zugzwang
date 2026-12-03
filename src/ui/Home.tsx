import { type FormEvent, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import { getPlayer, normalizeUser } from '../domain/chesscom.ts';
import { MOVE_LABELS } from '../domain/classify.ts';
import { type PgnGame, parseGamePgn } from '../domain/pgn.ts';
import { ApiError } from './ApiError.tsx';
import { Board } from './Board.tsx';
import { MoveBadge } from './MoveBadge.tsx';
import { storePastedGame } from './PastedGamePage.tsx';
import { PastePgn } from './PastePgn.tsx';
import { motionAllowed } from './theme.ts';
import './Home.css';

// Morphy's Opera game: a queen sacrifice and a rook mate on d8. Its finish plays on the home page's table, and
// it is a game to try the viewer with when chess.com is out of reach.
const EXAMPLE: PgnGame = {
  white: 'Morphy',
  black: 'Duque de Brunswick y conde Isouard',
  result: '1-0',
  date: '1858.11.02',
  pgn:
    '[White "Morphy"]\n[Black "Duque de Brunswick y conde Isouard"]\n[Result "1-0"]\n\n' +
    '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 ' +
    '10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 ' +
    '17. Rd8# 1-0',
};
// From 14… Qe6 to the mate: Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#. The black king stays on e8 throughout.
const FINALE = parseGamePgn(EXAMPLE.pgn).slice(-6);
const MATE = FINALE.length - 1;
const MOVE_MS = 1300;
const MATE_MS = 5000;

/** The step of the finale on show: it plays in a loop, or rests on the mate when motion is reduced. */
function useFinale() {
  const [step, setStep] = useState(() => (motionAllowed() ? 0 : MATE));
  useEffect(() => {
    if (!motionAllowed()) return;
    const id = setTimeout(() => setStep((s) => (s + 1) % FINALE.length), step === MATE ? MATE_MS : MOVE_MS);
    return () => clearTimeout(id);
  }, [step]);
  return step;
}

export function Home() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const [user, setUser] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const position = FINALE[useFinale()];
  const mate = position?.san?.endsWith('#') ?? false;

  function check() {
    const name = normalizeUser(user);
    if (!name) return;
    setChecking(true);
    setError(null);
    getPlayer(name).then(
      () => navigate(`/u/${encodeURIComponent(name)}`),
      (e) => {
        setError(e);
        setChecking(false);
      },
    );
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    check();
  }

  return (
    <main className="page home">
      <div className="home-hero">
        <div className="home-entry">
          <h1>{t('app.title')}</h1>
          <p className="home-lead">{t('home.lead')}</p>
          <div className="home-forms panel">
            <form className="user-form" onSubmit={submit}>
              <label htmlFor="user">{t('home.userLabel')}</label>
              <div className="user-form-row">
                <input
                  id="user"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  required
                />
                <button type="submit" disabled={checking}>
                  {t('home.submit')}
                </button>
              </div>
            </form>
            {error !== null && <ApiError error={error} onRetry={check} />}
            <PastePgn />
          </div>
        </div>
        <figure
          className="home-table"
          data-check={position?.san?.endsWith('+') || undefined}
          data-mate={mate || undefined}
        >
          <Board
            fen={position?.fen ?? ''}
            label={t('home.example.boardLabel')}
            marks={mate ? [{ square: 'e8', label: 'mate' }] : []}
          />
          <figcaption>
            <strong>{t('home.example.title')}</strong>
            <span>{t('home.example.caption')}</span>
            <button
              type="button"
              onClick={() => {
                storePastedGame(EXAMPLE);
                navigate('/pgn');
              }}
            >
              {t('home.example.open')}
            </button>
          </figcaption>
        </figure>
      </div>
      <section className="home-report" aria-labelledby="home-report-title">
        <h2 id="home-report-title">{t('home.report.title')}</h2>
        <div className="home-report-points">
          <div>
            <h3>{t('home.report.accuracyTitle')}</h3>
            <p>{t('home.report.accuracy')}</p>
          </div>
          <div>
            <h3>{t('home.report.labelsTitle')}</h3>
            <p className="home-badges">
              {MOVE_LABELS.map((label) => (
                <MoveBadge key={label} label={label} />
              ))}
            </p>
            <p>{t('home.report.labels')}</p>
          </div>
          <div>
            <h3>{t('home.report.localTitle')}</h3>
            <p>{t('home.report.local')}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
