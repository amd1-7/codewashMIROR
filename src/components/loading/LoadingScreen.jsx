import { useTranslation } from '../../i18n/context';
/**
 * Écran de chargement avec pourcentage (mission Performance #17).
 */
export default function LoadingScreen({ percent }) {
  const { t } = useTranslation();
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={t('loading.loading')}
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        background: '#1a1a2e',
        color: '#ffd700',
        fontFamily: 'monospace',
      }}
    >
      <p style={{ fontSize: '24px', margin: 0 }}>
        {t('loading.loading2')} {percent} %
      </p>
      <div style={{ width: '280px', height: '16px', border: '2px solid #ffd700' }}>
        <div
          data-testid="loading-bar"
          style={{ width: `${percent}%`, height: '100%', background: '#ffd700' }}
        />
      </div>
    </div>
  );
}
