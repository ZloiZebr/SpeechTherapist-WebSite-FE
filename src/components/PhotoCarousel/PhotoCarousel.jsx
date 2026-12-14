import { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchMedia,
  selectSectionMedia,
  selectMediaLoading,
} from '@/store/slices/media'

import styles from './PhotoCarousel.module.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
const fileUrl = (path) => `${API_URL}${path}`

function PhotoCarousel() {
  const dispatch = useDispatch()
  const items = useSelector(selectSectionMedia('carousel'))
  const isLoading = useSelector(selectMediaLoading)

  const [index, setIndex] = useState(0)
  const videoRefs = useRef([])

  useEffect(() => {
    dispatch(fetchMedia('carousel'))
  }, [dispatch])

  const pauseVideos = () => {
    videoRefs.current.forEach((video) => {
      if (video) video.pause()
    })
  }

  const goTo = (i) => {
    pauseVideos()
    setIndex((i + items.length) % items.length)
  }

  const prev = () => goTo(index - 1)
  const next = () => goTo(index + 1)

  if (isLoading && items.length === 0) {
    return <p style={{ textAlign: 'center' }}>Загрузка…</p>
  }
  if (items.length === 0) return null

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
            {items.map((item, i) => (
              <div className={styles.slide} key={item.id}>
                {item.media_type === 'video' ? (
                  <video
                    ref={(el) => { videoRefs.current[i] = el }}
                    src={fileUrl(item.url)}
                    controls
                    preload="metadata"
                    className={styles.media}
                  >
                    <track kind="captions" />
                  </video>
                ) : (
                  <img
                    src={fileUrl(item.url)}
                    alt={item.title || 'Занятие с логопедом'}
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
        {items.map((item, i) => (
          <button
            key={item.id}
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
