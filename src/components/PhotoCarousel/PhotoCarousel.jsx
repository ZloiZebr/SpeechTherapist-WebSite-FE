import { useState, useRef } from 'react'
import styles from './PhotoCarousel.module.css'

const SLIDES = [
  { type: 'video', src: '/videos/my_cabinet_1.mp4'},
  { type: 'photo', src: '/photos/photo_1.jpg' },
  { type: 'video', src: '/videos/lesson_1.mp4' },
  { type: 'photo', src: '/photos/photo_2.jpg' },
  { type: 'video', src: '/videos/lesson_2.mp4' },
  { type: 'photo', src: '/photos/photo_3.jpg' },
]

function PhotoCarousel() {
  const [index, setIndex] = useState(0)
  const videoRefs = useRef([])

  const pauseVideos = () => {
    videoRefs.current.forEach((video) => {
      if (video) video.pause()
    })
  }

  const goTo = (i) => {
    pauseVideos()
    setIndex((i + SLIDES.length) % SLIDES.length)
  }

  const prev = () => goTo(index - 1)
  const next = () => goTo(index + 1)

  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <button
          className={styles.arrow}
          onClick={prev}
          aria-label="Предыдущий слайд"
        >
          ‹
        </button>

        <div className={styles.viewport}>
          <div
            className={styles.track}
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {SLIDES.map((slide, i) => (
              <div className={styles.slide} key={slide.src}>
                {slide.type === 'video' ? (
                  <video
                    ref={(el) => { videoRefs.current[i] = el }}
                    src={slide.src}
                    controls
                    preload="metadata"
                    className={styles.media}
                  >
                    <track kind="captions" />
                  </video>
                ) : (
                  <img
                    src={slide.src}
                    alt={`Занятие с логопедом ${i + 1}`}
                    className={styles.media}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          className={styles.arrow}
          onClick={next}
          aria-label="Следующий слайд"
        >
          ›
        </button>
      </div>

      <div className={styles.dots}>
        {SLIDES.map((slide, i) => (
          <button
            key={slide.src}
            onClick={() => goTo(i)}
            aria-label={`Слайд ${i + 1}`}
            className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
          />
        ))}
      </div>
    </div>
  )
}

export default PhotoCarousel
