import { ChangeEvent, FormEvent, useState } from 'react';
import { Camera, CheckCircle2, Star, ThumbsUp, X } from 'lucide-react';
import { ARTISTS, ClientReview, SERVICES } from '../data/salonData';
import { SalonImage } from './SalonImage';

interface VerifiedReviewsProps {
  reviews: ClientReview[];
  onAddReview: (review: ClientReview) => void;
  onMarkHelpful: (id: string) => void;
}

export function VerifiedReviews({
  reviews,
  onAddReview,
  onMarkHelpful,
}: VerifiedReviewsProps) {
  const [artistFilter, setArtistFilter] = useState<string>('all');
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    url: string;
    caption: string;
  } | null>(null);
  const [showWriteForm, setShowWriteForm] = useState(false);

  const [clientName, setClientName] = useState('');
  const [serviceName, setServiceName] = useState(SERVICES[0].name);
  const [artistName, setArtistName] = useState(ARTISTS[0].name);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [uploadedPhoto, setUploadedPhoto] = useState<string>(
    '/src/assets/images/manicure_rose_quartz_1796316626061.jpg'
  );
  const [hasCustomUpload, setHasCustomUpload] = useState(false);

  const filteredReviews = reviews.filter(
    (r) => artistFilter === 'all' || r.artistName === artistFilter
  );

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '5.0';

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhoto(reader.result);
        setHasCustomUpload(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !comment.trim()) return;

    const newReview: ClientReview = {
      id: `rev-${Date.now()}`,
      clientName: clientName.trim(),
      serviceName,
      artistName,
      rating,
      visitDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      comment: comment.trim(),
      photoUrl: uploadedPhoto,
      verified: true,
      helpfulCount: 0,
    };

    onAddReview(newReview);
    setClientName('');
    setComment('');
    setRating(5);
    setHasCustomUpload(false);
    setShowWriteForm(false);
  };

  return (
    <section id="reviews" className="py-16 md:py-24 bg-[#F2EDE6]/70 border-t border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        {/* Header & Quantitative Proof */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A] mb-2">
              Verified Client Impressions
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1C1917] text-balance leading-tight">
              Client Reviews & Real Visit Photos
            </h2>
            <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
              Every photograph is captured at our atelier tables or submitted by a verified guest
              after their appointment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="font-mono text-2xl font-medium tabular-nums text-[#1C1917]">
                {avgRating} / 5.0
              </span>
              <span className="block text-xs text-[#57534E]">
                Across {314 + reviews.length} visits
              </span>
            </div>
            <div className="h-8 w-px bg-[#E5DEC9] hidden sm:block" />
            <div>
              <span className="font-mono text-2xl font-medium tabular-nums text-[#1C1917]">
                98%
              </span>
              <span className="block text-xs text-[#57534E]">3-week zero-lift retention</span>
            </div>
            <button
              type="button"
              onClick={() => setShowWriteForm(!showWriteForm)}
              className="px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#1C1917] text-white rounded-lg hover:bg-[#332E2A] transition-colors whitespace-nowrap cursor-pointer"
            >
              {showWriteForm ? 'Close Review Form' : 'Leave a Photo Review (+75 pts)'}
            </button>
          </div>
        </div>

        {/* Interactive Write Review Drawer */}
        {showWriteForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 bg-white border border-[#E5DEC9] rounded-2xl p-6 md:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-serif text-2xl text-[#1C1917]">
                Share Your Atelier Visit
              </h3>
              <span className="text-xs font-mono text-[#7A2E3A]">+75 Rare Club pts</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="rev-name" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Your Name
                </label>
                <input
                  id="rev-name"
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Elena M."
                  className="w-full px-3.5 py-2.5 min-h-[42px] text-sm bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg"
                />
              </div>

              <div>
                <label htmlFor="rev-service" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Treatment Received
                </label>
                <select
                  id="rev-service"
                  value={serviceName}
                  onChange={(e) => setServiceName(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[42px] text-xs bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg cursor-pointer"
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="rev-artist" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Nail Architect
                </label>
                <select
                  id="rev-artist"
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[42px] text-xs bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg cursor-pointer"
                >
                  {ARTISTS.map((a) => (
                    <option key={a.id} value={a.name}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <div>
                <span className="block text-xs font-medium text-[#1C1917] mb-1.5">Rating</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'fill-[#7A2E3A] text-[#7A2E3A]'
                            : 'text-[#D6CFC5]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#1C1917] mb-1.5">
                  Visit Photo
                </span>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-[#F2EDE6] text-[#1C1917] rounded-lg hover:bg-[#E7E0D5] cursor-pointer">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  {hasCustomUpload ? 'Change Photo' : 'Upload Manicure Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="w-14 h-14 rounded-lg overflow-hidden border border-[#E5DEC9] shrink-0">
                <SalonImage
                  src={uploadedPhoto}
                  alt="Preview of uploaded manicure"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rev-comment" className="block text-xs font-medium text-[#1C1917] mb-1.5">
                Your Review
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how your set wore over the past few weeks..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 min-h-[44px] text-xs font-medium bg-[#7A2E3A] text-white rounded-lg hover:bg-[#61222C] transition-colors cursor-pointer"
            >
              Publish Verified Review
            </button>
          </form>
        )}

        {/* Artist Filter Strip */}
        <div className="flex flex-wrap items-center gap-2 pb-6 mb-8 border-b border-[#E5DEC9]">
          <button
            type="button"
            onClick={() => setArtistFilter('all')}
            className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              artistFilter === 'all'
                ? 'bg-[#1C1917] text-white'
                : 'bg-white border border-[#E5DEC9] text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            All Verified Photos
          </button>
          {ARTISTS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setArtistFilter(a.name)}
              className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                artistFilter === a.name
                  ? 'bg-[#1C1917] text-white'
                  : 'bg-white border border-[#E5DEC9] text-[#57534E] hover:text-[#1C1917]'
              }`}
            >
              {a.name}
            </button>
          ))}
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12"
            >
              <button
                type="button"
                onClick={() =>
                  setLightboxPhoto({
                    url: review.photoUrl,
                    caption: `${review.serviceName} · by ${review.artistName} (Client: ${review.clientName})`,
                  })
                }
                className="sm:col-span-5 aspect-[4/3] sm:aspect-auto sm:h-full bg-[#F2EDE6] overflow-hidden cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#7A2E3A]"
              >
                <SalonImage
                  src={review.photoUrl}
                  alt={`Verified client manicure photo by ${review.clientName}`}
                  fallbackTitle={review.serviceName}
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                />
              </button>

              <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx < review.rating
                              ? 'fill-[#7A2E3A] text-[#7A2E3A]'
                              : 'text-[#E5DEC9]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#57534E]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#7A2E3A]" aria-hidden="true" />
                      Verified Visit
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#1C1917] leading-relaxed">
                    “{review.comment}”
                  </p>
                </div>

                <div className="pt-3 border-t border-[#F2EDE6] flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#1C1917]">{review.clientName}</p>
                    <p className="text-xs text-[#57534E]">
                      {review.artistName} · {review.visitDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onMarkHelpful(review.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#57534E] hover:text-[#1C1917] py-1 px-2 rounded-md hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="font-mono tabular-nums">{review.helpfulCount}</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/80 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-xl w-full bg-[#FAF8F5] rounded-2xl overflow-hidden border border-[#E5DEC9]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3] w-full bg-[#F2EDE6]">
              <SalonImage
                src={lightboxPhoto.url}
                alt={lightboxPhoto.caption}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-4">
              <p className="text-xs text-[#1C1917]">{lightboxPhoto.caption}</p>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo preview"
                className="p-2 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
