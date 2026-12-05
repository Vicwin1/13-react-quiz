import styles from './Question.module.css'

function Question({ question, answer: selectedAnswer, onAnswer, onNext, isLastQuestion }) {
  const isAnswered = selectedAnswer !== null

  return (
    <div className={styles.question}>
      <h1>{question.prompt}</h1>
      <p className={styles.helper}>Choose the answer that feels right · 1–4 to answer · Enter for next</p>
      <div className={styles.answers}>
        {question.answers.map((option, index) => (
          <button
            className={[
              styles.answer,
              isAnswered && option === question.correctAnswer ? styles.correct : '',
              isAnswered && option === selectedAnswer && option !== question.correctAnswer ? styles.incorrect : '',
            ].filter(Boolean).join(' ')}
            key={option}
            type="button"
            onClick={() => onAnswer(option)}
            disabled={isAnswered}
            aria-pressed={option === selectedAnswer}
          >
            <span className={styles.letter}>{String.fromCharCode(65 + index)}</span>
            <span>{option}</span>
            {isAnswered && option === question.correctAnswer && (
              <span className={styles.answerMark} aria-label="Correct answer">✓</span>
            )}
            {isAnswered && option === selectedAnswer && option !== question.correctAnswer && (
              <span className={styles.answerMark} aria-label="Your incorrect answer">×</span>
            )}
          </button>
        ))}
      </div>
      {isAnswered && (
        <p className={styles.feedback} role="status" aria-live="polite" aria-atomic="true">
          {selectedAnswer === question.correctAnswer ? 'That’s right! Nice one.' : `Not quite — the answer is ${question.correctAnswer}.`}
        </p>
      )}
      {isAnswered && (
        <button className={styles.nextButton} type="button" onClick={onNext}>
          {isLastQuestion ? 'See results' : 'Next question'} <span aria-hidden="true">↗</span>
        </button>
      )}
    </div>
  )
}

export default Question
