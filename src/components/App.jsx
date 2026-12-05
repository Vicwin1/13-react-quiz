import { useEffect, useReducer, useState } from 'react'
import StartScreen from './StartScreen.jsx'
import Question from './Question.jsx'
import ProgressBar from './ProgressBar.jsx'
import Timer from './Timer.jsx'
import ScoreBoard from './ScoreBoard.jsx'
import ResultScreen from './ResultScreen.jsx'
import LoadingScreen from './LoadingScreen.jsx'
import ErrorScreen from './ErrorScreen.jsx'
import useLocalStorageState from '../hooks/useLocalStorageState.js'
import styles from './App.module.css'

const RESPONSE_CODE_MESSAGES = {
  1: 'No questions matched those settings. Try another category or difficulty.',
  2: 'The API rejected the selected quiz settings. Please try again.',
  3: 'The trivia API could not find a session token.',
  4: 'The trivia API has no questions left for this session.',
  5: 'The trivia API is receiving too many requests. Wait a moment and retry.',
}

const INITIAL_SETTINGS = { amount: 10, category: 9, difficulty: 'easy' }
const AMOUNT_OPTIONS = [5, 10, 15]
const DIFFICULTY_OPTIONS = ['easy', 'medium', 'hard']

const initialState = {
  status: 'idle',
  questions: [],
  index: 0,
  answer: null,
  points: 0,
  secondsRemaining: 15,
  error: null,
}

function decodeHtmlEntities(value) {
  const textarea = document.createElement('textarea')
  textarea.innerHTML = value
  return textarea.value
}

function shuffleAnswers(answers) {
  const shuffled = [...answers]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
  }
  return shuffled
}

function normalizeQuestions(results) {
  return results.map((item) => {
    const correctAnswer = decodeHtmlEntities(item.correct_answer)
    const answers = shuffleAnswers([
      correctAnswer,
      ...item.incorrect_answers.map(decodeHtmlEntities),
    ])

    return {
      category: decodeHtmlEntities(item.category),
      prompt: decodeHtmlEntities(item.question),
      answers,
      correctAnswer,
    }
  })
}

function finishQuiz(state) {
  return {
    ...state,
    status: 'finished',
  }
}

function quizReducer(state, action) {
  switch (action.type) {
    case 'start':
      if (state.status === 'ready') {
        return { ...state, status: 'active', secondsRemaining: 15, error: null }
      }
      if (state.status === 'idle' || state.status === 'error') {
        return {
          ...state,
          status: 'loading',
          questions: [],
          index: 0,
          answer: null,
          points: 0,
          secondsRemaining: 15,
          error: null,
        }
      }
      return state
    case 'dataReceived':
      if (state.status !== 'loading') return state
      if (!action.questions.length) return { ...state, status: 'error' }
      return {
        ...state,
        status: 'ready',
        questions: action.questions,
        index: 0,
        answer: null,
        points: 0,
        secondsRemaining: 15,
        error: null,
      }
    case 'dataFailed':
      return state.status === 'loading'
        ? { ...state, status: 'error', error: action.error }
        : state
    case 'newAnswer': {
      if (state.status !== 'active' || state.answer !== null) return state
      const currentQuestion = state.questions[state.index]
      return {
        ...state,
        answer: action.answer,
        points: state.points + Number(action.answer === currentQuestion.correctAnswer),
      }
    }
    case 'nextQuestion':
      if (state.status !== 'active' || state.answer === null) return state
      if (state.index === state.questions.length - 1) return finishQuiz(state)
      return {
        ...state,
        index: state.index + 1,
        answer: null,
        secondsRemaining: 15,
      }
    case 'finish':
      return state.status === 'active' ? finishQuiz(state) : state
    case 'restart':
      return { ...initialState }
    case 'tick':
      if (state.status !== 'active') return state
      if (state.secondsRemaining <= 1) {
        return { ...finishQuiz(state), secondsRemaining: 0 }
      }
      return { ...state, secondsRemaining: state.secondsRemaining - 1 }
    default:
      return state
  }
}

function App() {
  const [state, dispatch] = useReducer(quizReducer, initialState)
  const [highscore, setHighscore] = useLocalStorageState('quizzy-highscore', 0)
  const [lastSettings, setLastSettings] = useLocalStorageState(
    'quizzy-last-settings',
    INITIAL_SETTINGS,
  )
  const [categoriesState, setCategoriesState] = useState({
    status: 'loading',
    categories: [],
    error: null,
  })
  const [categoriesRetry, setCategoriesRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    async function fetchCategories() {
      try {
        const response = await fetch('https://opentdb.com/api_category.php', {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Could not load quiz categories.')

        const data = await response.json()
        if (!Array.isArray(data.trivia_categories) || data.trivia_categories.length === 0) {
          throw new Error('The trivia API returned an invalid category list.')
        }

        setCategoriesState({
          status: 'ready',
          categories: data.trivia_categories,
          error: null,
        })
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setCategoriesState({
            status: 'error',
            categories: [],
            error: error instanceof Error ? error.message : 'Could not load quiz categories.',
          })
        }
      }
    }

    fetchCategories()
    return () => controller.abort()
  }, [categoriesRetry])

  useEffect(() => {
    if (state.status !== 'loading') return undefined

    const controller = new AbortController()
    const { amount, category, difficulty } = lastSettings
    const query = new URLSearchParams({
      amount: String(amount),
      category: String(category),
      difficulty,
      type: 'multiple',
    })

    async function fetchQuestions() {
      try {
        const response = await fetch(`https://opentdb.com/api.php?${query}`, {
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Could not reach the trivia API. Please try again.')

        const data = await response.json()
        if (data.response_code !== 0) {
          throw new Error(
            RESPONSE_CODE_MESSAGES[data.response_code]
              ?? 'The trivia API returned an unexpected response. Please try again.',
          )
        }
        if (!Array.isArray(data.results) || data.results.length === 0) {
          throw new Error(RESPONSE_CODE_MESSAGES[1])
        }

        dispatch({ type: 'dataReceived', questions: normalizeQuestions(data.results) })
      } catch (error) {
        if (error?.name !== 'AbortError') {
          dispatch({
            type: 'dataFailed',
            error: error instanceof Error ? error.message : 'Could not load questions.',
          })
        }
      }
    }

    fetchQuestions()
    return () => controller.abort()
  }, [state.status, lastSettings])

  useEffect(() => {
    if (state.status === 'ready') dispatch({ type: 'start' })
  }, [state.status])

  useEffect(() => {
    if (state.status === 'finished') {
      setHighscore((currentHighscore) => Math.max(currentHighscore, state.points))
    }
  }, [state.status, state.points, setHighscore])

  useEffect(() => {
    if (state.status !== 'active' || state.answer !== null) return undefined

    const intervalId = window.setInterval(() => {
      dispatch({ type: 'tick' })
    }, 1000)

    return () => window.clearInterval(intervalId)
  }, [state.status, state.answer])

  useEffect(() => {
    if (state.status !== 'active') return undefined

    function handleKeyDown(event) {
      if (/^[1-4]$/.test(event.key) && state.answer === null) {
        const selectedAnswer = state.questions[state.index]?.answers[Number(event.key) - 1]
        if (selectedAnswer !== undefined) {
          event.preventDefault()
          dispatch({ type: 'newAnswer', answer: selectedAnswer })
        }
        return
      }

      if (event.key === 'Enter' && state.answer !== null) {
        const targetButton = event.target instanceof HTMLElement
          && event.target.closest('button')
        if (!targetButton || targetButton.disabled) {
          event.preventDefault()
          dispatch({ type: 'nextQuestion' })
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.status, state.answer, state.index, state.questions])

  function startQuiz(config) {
    setLastSettings(config)
    dispatch({ type: 'start' })
  }

  function retryCategories() {
    setCategoriesState({ status: 'loading', categories: [], error: null })
    setCategoriesRetry((retry) => retry + 1)
  }

  const question = state.questions[state.index]
  const maxPoints = state.questions.length
  const progress = maxPoints
    ? ((state.index + Number(state.answer !== null)) / maxPoints) * 100
    : 0
  const storedSettings = lastSettings && typeof lastSettings === 'object'
    ? lastSettings
    : INITIAL_SETTINGS
  const settings = {
    amount: AMOUNT_OPTIONS.includes(Number(storedSettings.amount))
      ? Number(storedSettings.amount)
      : INITIAL_SETTINGS.amount,
    category: categoriesState.categories.some(
      (category) => category.id === Number(storedSettings.category),
    )
      ? Number(storedSettings.category)
      : categoriesState.categories[0]?.id ?? INITIAL_SETTINGS.category,
    difficulty: DIFFICULTY_OPTIONS.includes(storedSettings.difficulty)
      ? storedSettings.difficulty
      : INITIAL_SETTINGS.difficulty,
  }
  const bestScore = Math.max(highscore, state.status === 'finished' ? state.points : 0)

  return (
    <main className={styles.app}>
      <header className={styles.header}>
        <a
          className={styles.brand}
          href="#home"
          onClick={(event) => {
            event.preventDefault()
            dispatch({ type: 'restart' })
          }}
          aria-label="Quizzy home"
        >
          <span className={styles.brandIcon} aria-hidden="true">✦</span>
          <span>quizzy<span className={styles.brandDot}>.</span></span>
        </a>
        <div className={styles.headerTag}><span /> A little brain break</div>
      </header>

      {categoriesState.status === 'loading' && (
        <LoadingScreen message="Loading quiz categories..." />
      )}

      {categoriesState.status === 'error' && (
        <ErrorScreen
          message={categoriesState.error}
          onRetry={retryCategories}
        />
      )}

      {categoriesState.status === 'ready'
        && state.status === 'idle' && (
        <StartScreen
          categories={categoriesState.categories}
          settings={settings}
          onStart={startQuiz}
        />
      )}

      {(state.status === 'loading' || state.status === 'ready')
        && categoriesState.status === 'ready' && (
        <LoadingScreen message="Getting your questions ready..." />
      )}

      {state.status === 'error' && categoriesState.status === 'ready' && (
        <ErrorScreen
          message={state.error}
          onRetry={() => dispatch({ type: 'start' })}
        />
      )}

      {state.status === 'active' && question && (
        <section className={styles.quiz}>
          <div className={styles.quizTopline}>
            <button
              className={styles.backButton}
              type="button"
              onClick={() => dispatch({ type: 'restart' })}
            >
              <span aria-hidden="true">←</span> Setup
            </button>
            <span className={styles.questionCount}>
              QUESTION <strong>{String(state.index + 1).padStart(2, '0')}</strong> / {maxPoints}
            </span>
          </div>
          <ProgressBar progress={progress} />
          <div className={styles.quizMeta}>
            <span className={styles.categoryPill}>✦ {question.category}</span>
            <Timer secondsRemaining={state.secondsRemaining} />
          </div>
          <Question
            question={question}
            answer={state.answer}
            onAnswer={(answer) => dispatch({ type: 'newAnswer', answer })}
            onNext={() => dispatch({ type: 'nextQuestion' })}
            isLastQuestion={state.index === maxPoints - 1}
          />
        </section>
      )}

      {state.status === 'finished' && (
        <ResultScreen
          score={state.points}
          total={maxPoints}
          onPlayAgain={() => dispatch({ type: 'restart' })}
        >
          <ScoreBoard
            score={state.points}
            total={maxPoints}
            highscore={bestScore}
          />
        </ResultScreen>
      )}

      <footer className={styles.footer}>
        Made for curious minds <span aria-hidden="true">✦</span>
      </footer>
    </main>
  )
}

export default App
