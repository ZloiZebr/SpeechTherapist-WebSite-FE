import styles from './CommentsModeration.module.css';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/client';
import RejectReasonModal from '@/components/RejectReasonModal/RejectReasonModal';

const CommentsModeration = () => {
  const [comments, setComments] = useState([]);
  const [status, setStatus] = useState('idle');
  const [rejectId, setRejectId] = useState(null);

  const loadPending = async () => {
    try {
      setStatus('loading');
      const { data } = await api.get('/comments/pending');
      setComments(data);
      setStatus('succeeded');
    } catch {
      setStatus('failed');
    }
  };

  useEffect(() => {
    loadPending();
  }, []);

  // группируем комментарии по статьям
  const grouped = useMemo(() => {
    const map = new Map();
    for (const comment of comments) {
      const key = comment.article_id;
      if (!map.has(key)) {
        map.set(key, {
          article_id: comment.article_id,
          article_title: comment.article_title,
          article_slug: comment.article_slug,
          items: [],
        });
      }
      map.get(key).items.push(comment);
    }
    return [...map.values()];
  }, [comments]);

  const handleApprove = async (commentId) => {
    try {
      await api.patch(`/comments/${commentId}/approve`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch {
      setStatus('failed');
    }
  };

  // вызывается из модалки с указанной причиной
  const handleReject = async (reason) => {
    try {
      await api.delete(`/comments/${rejectId}`, {
        data: { reason },
      });
      setComments((prev) => prev.filter((c) => c.id !== rejectId));
      setRejectId(null);
    } catch {
      alert('Не удалось удалить комментарий');
    }
  };

  return (
    <div className={styles.section}>
      <h2 className={styles.subtitle}>Комментарии на модерации</h2>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && (
        <p className={styles.noteError}>Не удалось загрузить очередь модерации</p>
      )}
      {status === 'succeeded' && comments.length === 0 && (
        <p className={styles.note}>Очередь пуста — все комментарии обработаны</p>
      )}

      {status === 'succeeded' &&
        grouped.map((group) => (
          <div key={group.article_id} className={styles.articleGroup}>
            {group.article_slug ? (
              <Link
                to={`/articles/${group.article_slug}`}
                className={styles.articleTitle}
              >
                {group.article_title}
              </Link>
            ) : (
              <span className={styles.articleTitle}>{group.article_title}</span>
            )}

            {group.items.map((comment) => (
              <div key={comment.id} className={styles.item}>
                <p className={styles.content}>{comment.content}</p>
                <div className={styles.meta}>
                  <span className={styles.author}>{comment.author_name}</span>
                  <span className={styles.date}>
                    {new Date(comment.created_at).toLocaleString('ru-RU', {
                      day: 'numeric',
                      month: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.approveButton}
                    onClick={() => handleApprove(comment.id)}
                  >
                    Одобрить
                  </button>
                  <button
                    type="button"
                    className={styles.rejectButton}
                    onClick={() => setRejectId(comment.id)}
                  >
                    Отклонить
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {rejectId !== null && (
        <RejectReasonModal
          title="Удаление комментария"
          onConfirm={handleReject}
          onClose={() => setRejectId(null)}
        />
      )}
    </div>
  );
};

export default CommentsModeration;
