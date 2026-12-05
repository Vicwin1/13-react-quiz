import styles from './ResultScreen.module.css'

function ResultScreen({ score, total, onPlayAgain, children }) {
  return (
    <section className={styles.result}>
      <div className={styles.confetti} aria-hidden="true">✦</div>
      <div className={styles.resultIcon} aria-hidden="true">✳</div>
      <div className={styles.eyebrow}>QUIZ COMPLETE</div>
      <h1>Look at that<br />bright <span>brain!</span></h1>
      <p className={styles.message}>You got <strong>{score} out of {total}</strong> right. Pretty great work!</p>
      {children}
      <p className={styles.note}>Your best score is saved until you refresh.</p>
      <button className={styles.playButton} type="button" onClick={onPlayAgain}>
        Play again <span aria-hidden="true">↗</span>
      </button>
    </section>
  )
}

export default ResultScreen
