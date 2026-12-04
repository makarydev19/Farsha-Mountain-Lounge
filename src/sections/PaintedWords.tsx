import { paintedWords } from '@/src/content/site'
import PauseOffscreen from '../components/motion/PauseOffscreen'

const styles = [
  'plank -rotate-1',
  'plaque plaque-screws rotate-1 px-8',
  'plank plank-rust rotate-[0.6deg]',
  'bg-bone text-[#2a1c14] -rotate-[0.8deg] shadow-[0_10px_20px_-12px_rgb(0_0_0/0.6)]',
  'plank rotate-[1.2deg]',
  'plaque plaque-screws -rotate-1 px-8',
  'bg-ember text-cream rotate-[0.5deg] shadow-[0_10px_20px_-12px_rgb(0_0_0/0.6)]'
]

/** A slow line of Farsha's own painted signs. Pauses offscreen; static under reduced motion. */
export default function PaintedWords() {
  const row = (dup: boolean) => (
    <ul className={`flex shrink-0 items-center gap-5 pe-5 ${dup ? 'marquee-dup' : ''}`} aria-hidden={dup || undefined}>
      {paintedWords.map((word, i) => {
        const isAr = /[؀-ۿ]/.test(word) && !/[A-Za-z]/.test(word)
        return (
          <li
            key={word + i}
            lang={isAr ? 'ar' : undefined}
            dir={isAr ? 'rtl' : undefined}
            className={`whitespace-nowrap rounded px-6 py-3 text-2xl sm:text-3xl ${isAr ? 'ruqaa' : 'display'} ${styles[i % styles.length]}`}
          >
            {word}
          </li>
        )
      })}
    </ul>
  )
  return (
    <PauseOffscreen className='grain bg-paper-2 overflow-hidden py-8 sm:py-10'>
      <div className='marquee-track'>
        {row(false)}
        {row(true)}
      </div>
    </PauseOffscreen>
  )
}
