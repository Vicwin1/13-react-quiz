import styles from './ErrorScreen.module.css'

function ErrorScreen({ message, onRetry }) {
  return (
    <section className={styles.error}>
      <div className={styles.icon} aria-hidden="true">!</div>
      <h1>Oops, that didn&apos;t work.</h1>
      <p>{message}</p>
      <button className={styles.retry} type="button" onClick={onRetry}>
        Try again <span aria-hidden="true">↗</span>
      </button>
    </section>
  )
}

export default ErrorScreen
