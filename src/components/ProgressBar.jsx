import styles from './ProgressBar.module.css'

function ProgressBar({ progress }) {
  const boundedProgress = Math.min(100, Math.max(0, progress))

  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label="Quiz progress"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={boundedProgress}
    >
      <div className={styles.fill} style={{ width: `${boundedProgress}%` }} />
    </div>
  )
}

export default ProgressBar
