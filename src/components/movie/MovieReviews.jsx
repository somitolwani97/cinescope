import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  MessageSquare,
  Pencil,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import { useMovies } from '../../hooks/useMovies';
import { formatReleaseDate, getAvatarUrl } from '../../utils/formatters';
import { Button } from '../common/Button';
import { SectionHeader } from '../common/SectionHeader';

function StarPicker({ value, onChange, idPrefix = 'star' }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div
      className="inline-flex items-center gap-1"
      role="radiogroup"
      aria-label="Personal star rating"
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = (hovered || value) >= star;
        return (
          <button
            key={star}
            id={`${idPrefix}-${star}`}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star === 1 ? '' : 's'}`}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(star)}
            className="rounded p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={`h-5 w-5 transition-colors ${
                active
                  ? 'fill-cinema-gold text-cinema-gold'
                  : 'text-cinema-subtle hover:text-zinc-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

function sanitizeReviewText(raw = '') {
  return String(raw)
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function TmdbReviewCard({ review }) {
  const [expanded, setExpanded] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const author = review.author_details?.name || review.author || 'Community Member';
  const username = review.author_details?.username || '';
  const rating = review.author_details?.rating;
  const avatarUrl = !avatarError
    ? getAvatarUrl(review.author_details?.avatar_path)
    : null;
  const content = sanitizeReviewText(review.content || '');
  const isLong = content.length > 360;
  const displayContent =
    isLong && !expanded ? `${content.slice(0, 360).trim()}…` : content;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/[0.1] bg-cinema-elevated">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={author}
                onError={() => setAvatarError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-4 w-4 text-cinema-subtle" />
            )}
          </div>
          <div>
            <p className="font-heading text-sm font-semibold text-white">
              {author}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs text-cinema-muted">
              {username && <span>@{username}</span>}
              {review.created_at && (
                <span>· {formatReleaseDate(review.created_at.slice(0, 10))}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
            Community
          </span>
          {rating != null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-cinema-gold/30 bg-cinema-gold/10 px-2.5 py-0.5 text-xs font-semibold text-cinema-gold">
              <Star className="h-3 w-3 fill-cinema-gold" />
              {Number(rating).toFixed(1)}/10
            </span>
          )}
        </div>
      </div>

      <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
        {displayContent}
      </p>

      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-3 text-xs font-semibold text-cinema-gold transition-colors hover:text-cinema-gold-hover"
        >
          {expanded ? 'Show Less' : 'Read More'}
        </button>
      )}
    </motion.article>
  );
}

export function MovieReviews({
  movieId,
  movieTitle,
  isReleased,
  tmdbReviews = [],
  isLoadingTmdb = false,
}) {
  const {
    getLocalReviews,
    addLocalReview,
    updateLocalReview,
    deleteLocalReview,
  } = useMovies();

  const localList = getLocalReviews(movieId);

  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const cleaned = text.trim();
    if (!cleaned) {
      setFormError('Please write a short review before saving.');
      return;
    }
    setFormError('');
    if (editingId) {
      updateLocalReview(movieId, editingId, { rating, text: cleaned });
      setEditingId(null);
    } else {
      addLocalReview(movieId, { rating, text: cleaned, movieTitle });
    }
    setText('');
    setRating(5);
  };

  const handleEdit = (review) => {
    setEditingId(review.id);
    setRating(review.rating);
    setText(review.text);
    setFormError('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setRating(5);
    setText('');
    setFormError('');
  };

  return (
    <section className="glass-surface space-y-8 rounded-3xl p-6 sm:p-8">
      <SectionHeader
        title="Reviews"
        subtitle="Clearly separated between your personal saved reviews and community reviews."
        accent="gold"
        className="mb-0"
      />

      {/* Local Personal Reviews */}
      <div className="space-y-5 border-b border-white/[0.08] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h3 className="font-heading text-lg font-semibold text-white">
              Your Personal Review
            </h3>
            <span className="rounded-full border border-cinema-gold/35 bg-cinema-gold/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
              Saved Locally · 1–5 Stars
            </span>
          </div>
          {localList.length > 0 && (
            <span className="text-xs text-cinema-muted">
              {localList.length} personal {localList.length === 1 ? 'note' : 'notes'}
            </span>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-white/[0.08] bg-black/30 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-cinema-subtle">
                Your Rating
              </span>
              <StarPicker value={rating} onChange={setRating} />
              <span className="text-xs font-semibold text-cinema-gold">
                {rating} / 5
              </span>
            </div>
            {editingId && (
              <span className="text-xs text-cinema-gold">Editing review</span>
            )}
          </div>

          <textarea
            rows={3}
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (formError) setFormError('');
            }}
            placeholder={`Write your personal thoughts on ${movieTitle}...`}
            className="cinema-input resize-y"
          />

          {formError && (
            <p className="text-xs font-medium text-red-300">{formError}</p>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="submit" variant="gold" size="sm">
              {editingId ? 'Save Changes' : 'Save Personal Review'}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCancelEdit}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>

        <AnimatePresence initial={false}>
          {localList.length > 0 && (
            <div className="space-y-3">
              {localList.map((review) => (
                <motion.article
                  key={review.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl border border-cinema-gold/25 bg-cinema-gold/[0.05] p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-cinema-gold/20 px-2.5 py-0.5 text-xs font-bold text-cinema-gold">
                        <Star className="h-3.5 w-3.5 fill-cinema-gold" />
                        {review.rating} / 5
                      </span>
                      <span className="rounded-full border border-cinema-gold/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                        Personal · LocalStorage
                      </span>
                      <span className="text-xs text-cinema-muted">
                        {formatReleaseDate(review.updatedAt?.slice(0, 10))}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEdit(review)}
                        aria-label="Edit personal review"
                        className="rounded-lg p-1.5 text-cinema-muted transition-colors hover:bg-white/[0.08] hover:text-cinema-gold"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLocalReview(movieId, review.id)}
                        aria-label="Delete personal review"
                        className="rounded-lg p-1.5 text-cinema-muted transition-colors hover:bg-red-500/15 hover:text-red-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-100">
                    {review.text}
                  </p>
                </motion.article>
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* TMDB Community Reviews (Released Movies Only) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h3 className="font-heading text-lg font-semibold text-white">
              Community Reviews
            </h3>
            <span className="rounded-full border border-white/[0.12] bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
              Verified API Data
            </span>
          </div>
          {isReleased && tmdbReviews.length > 0 && (
            <span className="text-xs text-cinema-muted">
              {tmdbReviews.length}{' '}
              {tmdbReviews.length === 1 ? 'review' : 'reviews'}
            </span>
          )}
        </div>

        {!isReleased ? (
          <div className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-black/25 p-5 text-sm text-cinema-muted">
            <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-cinema-gold" />
            <p>
              Community reviews are only displayed for movies that have
              already been released. Once this film releases, verified community
              reviews will appear here automatically.
            </p>
          </div>
        ) : isLoadingTmdb ? (
          <div className="space-y-3">
            {[1, 2].map((item) => (
              <div
                key={item}
                className="h-28 rounded-2xl border border-white/[0.06] skeleton-shimmer"
              />
            ))}
          </div>
        ) : tmdbReviews.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-black/25 px-6 py-10 text-center">
            <MessageSquare className="mb-3 h-7 w-7 text-cinema-subtle" />
            <p className="font-heading text-sm font-semibold text-zinc-200">
              No community reviews yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-cinema-muted">
              No external reviews are available for this movie yet. You can
              still save your own personal review above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {tmdbReviews.map((review) => (
              <TmdbReviewCard key={review.id} review={review} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default MovieReviews;
