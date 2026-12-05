import styles from './LoadingScreen.module.css'

function LoadingScreen({ message }) {
  return (
    <section className={styles.loading} role="status" aria-live="polite">
      <span className={styles.icon} aria-hidden="true">✦</span>
      <h1>{message}</h1>
      <p>Just a moment...</p>
    </section>
  )
}

export default LoadingScreen
