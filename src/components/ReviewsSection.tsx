import React, {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {CheckCircle2, MessageSquarePlus, Star} from 'lucide-react';
import {useStore} from '../context/StoreContext';

export function ReviewsSection() {
  const {t, reviews, products, submitReview} = useStore();
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [formOpen, setFormOpen] = useState(false);

  const [authorName, setAuthorName] = useState('');
  const [location, setLocation] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const effectiveProductId = selectedProductId || products[0]?.id || 'vlr-watch-01';

  const stats = useMemo(() => {
    const total = reviews.length || 1;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = reviews.length ? (sum / reviews.length).toFixed(1) : '5.0';
    const breakdown = [5, 4, 3, 2, 1].map((star) => {
      const count = reviews.filter((r) => r.rating === star).length;
      const pct = Math.round((count / total) * 100);
      return {star, count, pct};
    });
    return {avg, total: reviews.length, breakdown};
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      const matchRating = ratingFilter === 'all' || r.rating === ratingFilter;
      const matchProduct = productFilter === 'all' || r.productId === productFilter;
      return matchRating && matchProduct;
    });
  }, [reviews, ratingFilter, productFilter]);

  const handlePublishReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      await submitReview({
        productId: effectiveProductId,
        authorName,
        location,
        rating,
        title,
        comment,
      });
      setAuthorName('');
      setLocation('');
      setTitle('');
      setComment('');
      setRating(5);
      setSubmitSuccess(true);
      setFormOpen(false);
      window.setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="velora-navy-prism text-white py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white tracking-tight [text-wrap:balance]">
              {t.reviewsHeading}
            </h2>
            <p className="text-sm sm:text-base text-slate-300 mt-2 max-w-xl">
              {t.reviewsSubheading}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFormOpen((prev) => !prev)}
            className="velora-shimmer inline-flex items-center gap-2 bg-white text-[#061128] hover:bg-[#EFF6FF] px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer self-start lg:self-auto"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>{t.writeReview}</span>
          </button>
        </div>

        {/* Interactive Write Review Drawer/Panel */}
        <AnimatePresence>
          {formOpen && (
            <motion.form
              initial={{opacity: 0, y: -10}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -10}}
              transition={{duration: 0.22}}
              onSubmit={handlePublishReview}
              className="mb-10 rounded-xl bg-white text-[#061128] p-6 sm:p-8 shadow-xl border border-slate-200"
            >
              <div className="flex items-center justify-between gap-4 mb-5">
                <h3 className="font-display text-2xl font-semibold text-[#061128]">
                  {t.writeReview}
                </h3>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="text-xs font-semibold text-slate-500 hover:text-[#061128] cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Product
                  </label>
                  <select
                    value={effectiveProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="e.g. Tariq Mahmood"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    City / Region
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Lahore, Dubai"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Star Rating
                  </label>
                  <div className="flex items-center gap-1.5 h-[38px]">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="p-1 cursor-pointer transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating
                              ? 'fill-[#1D4ED8] text-[#1D4ED8]'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ms-2 text-xs font-mono-tabular font-semibold text-[#061128]">
                      {rating}.0
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 mb-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Headline
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Summarize your impression"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Review
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share details on finish, packaging, or delivery..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#061128] focus:outline-none focus:border-[#1D4ED8]"
                  />
                </div>
              </div>

              {submitError && (
                <p className="text-xs font-medium text-rose-700 mb-3">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="velora-shimmer px-6 py-2.5 rounded-lg text-sm font-semibold bg-[#061128] text-white hover:bg-[#0B1F44] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {submitting ? 'Publishing...' : t.submitReview}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {submitSuccess && (
          <div className="mb-8 rounded-lg bg-white/10 border border-white/20 px-4 py-3 text-sm text-white flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#93C5FD]" />
            <span>Thank you. Your verified review is now live across all Velora sessions.</span>
          </div>
        )}

        {/* Rating Breakdown + Filter Strip */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Aggregate Score Panel */}
          <div className="lg:col-span-4 rounded-xl bg-white/5 border border-white/15 p-6 space-y-5">
            <div className="flex items-baseline gap-3">
              <span className="font-display text-5xl font-semibold text-white font-mono-tabular">
                {stats.avg}
              </span>
              <div>
                <div className="flex items-center gap-1">
                  {Array.from({length: 5}).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-[#60A5FA] text-[#60A5FA]"
                    />
                  ))}
                </div>
                <p className="text-xs text-slate-300 mt-1 font-mono-tabular">
                  {stats.total} Verified Reviews
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/10">
              {stats.breakdown.map((row) => {
                const isActive = ratingFilter === row.star;
                return (
                  <button
                    key={row.star}
                    type="button"
                    onClick={() =>
                      setRatingFilter((prev) => (prev === row.star ? 'all' : row.star))
                    }
                    className={`w-full flex items-center gap-3 text-xs py-1 rounded transition-colors cursor-pointer ${
                      isActive ? 'text-[#93C5FD] font-semibold' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <span className="w-10 text-start font-mono-tabular">{row.star} ★</span>
                    <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-[#60A5FA] rounded-full transition-all duration-300"
                        style={{width: `${row.pct}%`}}
                      />
                    </div>
                    <span className="w-8 text-end font-mono-tabular">{row.count}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <label className="block text-xs text-slate-300 font-medium">
                Filter by Collection Piece
              </label>
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-[#040B1B] border border-white/20 text-white focus:outline-none focus:border-[#60A5FA]"
              >
                <option value="all">All Pieces</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {ratingFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setRatingFilter('all')}
                  className="text-xs text-[#93C5FD] hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  {t.allRatings}
                </button>
              )}
            </div>
          </div>

          {/* Review Cards Grid */}
          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl bg-white text-[#061128] p-6 flex flex-col justify-between gap-4 border border-slate-200/80 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-0.5">
                      {Array.from({length: 5}).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating
                              ? 'fill-[#1D4ED8] text-[#1D4ED8]'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500 font-mono-tabular">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-[#061128] leading-snug">
                    {review.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-2">
                    {review.comment}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#061128]">
                      {review.authorName} · {review.location}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#1D4ED8] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{t.verifiedBuyer}</span>
                    </span>
                  </div>
                  <p className="text-slate-500 truncate">{review.productName}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
