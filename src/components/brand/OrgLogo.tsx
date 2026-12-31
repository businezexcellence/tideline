import styles from './OrgLogo.module.css';

/** BusinezExcellence StartX LLP wordmark: teal icon + "Businez" + "Excellence" (capital E) + "StartX LLP". */
export default function OrgLogo({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span className={`${styles.org} ${styles[size]} ${className}`}>
      <svg className={styles.icon} viewBox="0 0 64 64" aria-hidden="true">
        <rect width="64" height="64" rx="12" fill="#0B6B5D" />
        <path d="M15 13v36h36" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M22 41l8.5-9 7 6.5L48 26" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M40 22.5h10.5V33z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      </svg>
      <span className={styles.name}>
        <span className={styles.word}>
          Businez<b>Excellence</b>
        </span>
        <small>StartX LLP</small>
      </span>
    </span>
  );
}
