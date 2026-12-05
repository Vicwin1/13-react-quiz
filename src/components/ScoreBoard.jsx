import styles from './ScoreBoard.module.css'

function ScoreBoard({ score, total, highscore }) {
  return (
    <div className={styles.scoreBoard}>
      <div className={styles.scoreItem}>
        <span className={styles.scoreValue}>{score}<span>/{total}</span></span>
        <span className={styles.scoreLabel}>YOUR SCORE</span>
      </div>
      <div className={styles.divider} />
      <div className={styles.scoreItem}>
        <span className={styles.scoreValue}>{Math.round((score / total) * 100)}<span>%</span></span>
        <span className={styles.scoreLabel}>ACCURACY</span>
      </div>
      <div className={styles.divider} />
      <div className={styles.scoreItem}>
        <span className={styles.scoreValue}>{highscore}<span>/{total}</span></span>
        <span className={styles.scoreLabel}>BEST SCORE</span>
      </div>
    </div>
  )
}

export default ScoreBoard
