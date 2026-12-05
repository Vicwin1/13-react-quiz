import styles from './StartScreen.module.css'

function StartScreen({ categories, settings, onStart }) {
  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    onStart({
      amount: Number(formData.get('amount')),
      category: Number(formData.get('category')),
      difficulty: formData.get('difficulty'),
    })
  }

  return (
    <section className={styles.start}>
      <div className={styles.intro}>
        <div className={styles.eyebrow}><span /> YOUR NEXT LITTLE CHALLENGE</div>
        <h1>Ready to give<br />your brain a <span>workout?</span></h1>
        <p>Pick your vibe, trust your gut, and see what you know.</p>
        <div className={styles.stars} aria-hidden="true">✳ <span>✦</span> ✳</div>
      </div>

      <form className={styles.setupCard} onSubmit={handleSubmit}>
        <div className={styles.cardHeading}>
          <span className={styles.cardIcon} aria-hidden="true">✦</span>
          <div>
            <h2>Make it yours</h2>
            <p>Set up your perfect quiz.</p>
          </div>
        </div>

        <label className={styles.field}>
          <span>Choose a category</span>
          <select name="category" defaultValue={String(settings.category)}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>

        <label className={styles.field}>
          <span>How tricky?</span>
          <select name="difficulty" defaultValue={settings.difficulty}>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>

        <fieldset className={styles.field}>
          <legend>How many questions?</legend>
          <div className={styles.countOptions}>
            {[5, 10, 15].map((count) => (
              <label className={styles.countOption} key={count}>
                <input
                  type="radio"
                  name="amount"
                  value={count}
                  defaultChecked={count === settings.amount}
                />
                <span>{count}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <button className={styles.startButton} type="submit">
          Let&apos;s play <span aria-hidden="true">↗</span>
        </button>
        <div className={styles.cardNote}><span>✦</span> Choose your category and difficulty to get started.</div>
      </form>

      <div className={styles.doodle} aria-hidden="true">✳</div>
    </section>
  )
}

export default StartScreen
