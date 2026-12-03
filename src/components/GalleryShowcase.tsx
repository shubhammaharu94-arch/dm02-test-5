import { useMemo, useState } from 'react';
import { ArrowUpRight, Palette, Calendar, X } from 'lucide-react';
import {
  ARTISTS,
  GALLERY_LOOKS,
  GalleryLook,
  ManicureStyle,
} from '../data/salonData';
import { SalonImage } from './SalonImage';

interface GalleryShowcaseProps {
  onTryLook: (look: GalleryLook) => void;
  onBookLook: (look: GalleryLook) => void;
}

const STYLE_FILTERS: Array<'All' | ManicureStyle> = [
  'All',
  'Chrome & Glaze',
  'Velvet Cat-Eye',
  'Sculptural French',
  'Tortoiseshell',
  'Sheer Aura',
];

function SpecimenPlate({ look }: { look: GalleryLook }) {
  const baseHex = look.svgPreview?.baseHex || look.shadeHex;
  const accentHex = look.svgPreview?.accentHex || '#FAF8F5';
  const pattern = look.svgPreview?.pattern || 'chrome-tip';

  return (
    <div className="w-full h-full bg-[#EFE9E0] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <svg
        viewBox="0 0 240 160"
        className="w-full max-w-[210px] h-auto"
        aria-label={`${look.title} nail specimen`}
      >
        <defs>
          <linearGradient id={`grad-${look.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={baseHex} />
            <stop offset="55%" stopColor={pattern === 'matcha-glass' ? accentHex : baseHex} stopOpacity="0.92" />
            <stop offset="100%" stopColor={baseHex} />
          </linearGradient>
          <linearGradient id={`sheen-${look.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Three editorial nail tips resting on a stone tray */}
        <rect x="20" y="130" width="200" height="1" fill="#D4C9BA" />
        {[0, 1, 2].map((idx) => {
          const cx = 62 + idx * 58;
          const height = idx === 1 ? 94 : 84;
          const yTop = idx === 1 ? 26 : 36;
          return (
            <g key={idx}>
              <path
                d={`M ${cx - 18} ${yTop + height} L ${cx - 16} ${yTop + 26} Q ${cx} ${yTop - 12} ${cx + 16} ${yTop + 26} L ${cx + 18} ${yTop + height} Q ${cx} ${yTop + height + 8} ${cx - 18} ${yTop + height} Z`}
                fill={`url(#grad-${look.id})`}
                stroke="#D8CFC2"
                strokeWidth="1"
              />
              {pattern === 'chrome-tip' && (
                <path
                  d={`M ${cx - 15} ${yTop + 23} Q ${cx} ${yTop - 10} ${cx + 15} ${yTop + 23} Q ${cx} ${yTop + 14} ${cx - 15} ${yTop + 23} Z`}
                  fill={accentHex}
                />
              )}
              {pattern === 'botanical-foil' && (
                <ellipse
                  cx={cx + 2}
                  cy={yTop + 42}
                  rx="8"
                  ry="22"
                  transform={`rotate(-16 ${cx + 2} ${yTop + 42})`}
                  fill={accentHex}
                  fillOpacity="0.28"
                />
              )}
              <path
                d={`M ${cx - 9} ${yTop + 18} Q ${cx - 4} ${yTop + 45} ${cx - 8} ${yTop + height - 14}`}
                stroke={`url(#sheen-${look.id})`}
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          );
        })}
      </svg>
      <span className="mt-2 font-mono text-[11px] tracking-wide text-[#57534E]">
        Atelier Specimen · {look.shape}
      </span>
    </div>
  );
}

export function GalleryShowcase({ onTryLook, onBookLook }: GalleryShowcaseProps) {
  const [selectedStyle, setSelectedStyle] = useState<'All' | ManicureStyle>('All');
  const [selectedArtist, setSelectedArtist] = useState<string>('all');
  const [activeLook, setActiveLook] = useState<GalleryLook | null>(null);

  const filteredLooks = useMemo(() => {
    return GALLERY_LOOKS.filter((look) => {
      const styleMatch = selectedStyle === 'All' || look.style === selectedStyle;
      const artistMatch = selectedArtist === 'all' || look.artistId === selectedArtist;
      return styleMatch && artistMatch;
    });
  }, [selectedStyle, selectedArtist]);

  const resetFilters = () => {
    setSelectedStyle('All');
    setSelectedArtist('all');
  };

  return (
    <section id="gallery" className="py-16 md:py-24 border-t border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A] mb-2">
              Recent Atelier Work
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1C1917] text-balance leading-tight">
              Curated Manicure Gallery
            </h2>
            <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
              Browse recent sets sculpted at our SoHo tables. Filter by finish or nail architect, then
              test any shade on your own hand tone or reserve the exact look.
            </p>
          </div>
          <div className="text-xs font-mono tabular-nums text-[#57534E]">
            Showing {filteredLooks.length} of {GALLERY_LOOKS.length} looks
          </div>
        </div>

        {/* Interactive Filter Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 mb-8 border-b border-[#E5DEC9]">
          {/* Style Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter gallery by manicure style"
          >
            {STYLE_FILTERS.map((style) => {
              const active = selectedStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => setSelectedStyle(style)}
                  className={`px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2E3A] ${
                    active
                      ? 'bg-[#1C1917] text-[#FAF8F5]'
                      : 'bg-[#F2EDE6] text-[#57534E] hover:text-[#1C1917] hover:bg-[#E9E2D7]'
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>

          {/* Artist Filter Selector */}
          <div className="flex items-center gap-3 shrink-0">
            <label
              htmlFor="gallery-artist-filter"
              className="text-xs font-medium text-[#57534E] whitespace-nowrap"
            >
              Artist
            </label>
            <select
              id="gallery-artist-filter"
              value={selectedArtist}
              onChange={(e) => setSelectedArtist(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 text-xs font-medium bg-white border border-[#E5DEC9] rounded-lg text-[#1C1917] focus-visible:outline-2 focus-visible:outline-[#7A2E3A] cursor-pointer"
            >
              <option value="all">All Artists</option>
              {ARTISTS.map((artist) => (
                <option key={artist.id} value={artist.id}>
                  {artist.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredLooks.length === 0 ? (
          <div className="py-16 px-6 text-center bg-[#F2EDE6] rounded-xl border border-[#E5DEC9]">
            <p className="font-serif text-2xl text-[#1C1917]">No manicures match that combination</p>
            <p className="mt-2 text-sm text-[#57534E]">
              Try selecting another style or resetting the artist filter to view the full collection.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 text-xs font-medium bg-[#1C1917] text-[#FAF8F5] rounded-lg hover:bg-[#332E2A] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredLooks.map((look) => (
              <article
                key={look.id}
                className="group bg-white border border-[#E5DEC9] rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setActiveLook(look)}
                  className="text-left w-full focus-visible:outline-2 focus-visible:outline-[#7A2E3A] cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EDE6]">
                    {look.image ? (
                      <SalonImage
                        src={look.image}
                        alt={`${look.title} manicure by ${look.artistName}`}
                        fallbackTitle={look.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <SpecimenPlate look={look} />
                    )}
                  </div>
                </button>

                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#57534E] mb-1.5">
                      <span>{look.style}</span>
                      <span aria-hidden="true">·</span>
                      <span>{look.artistName}</span>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveLook(look)}
                        className="text-left font-serif text-xl font-medium text-[#1C1917] hover:text-[#7A2E3A] transition-colors cursor-pointer"
                      >
                        {look.title}
                      </button>
                      <span className="font-mono text-sm tabular-nums text-[#1C1917] shrink-0">
                        ${look.price}
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#F2EDE6] flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onTryLook(look)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#57534E] hover:text-[#1C1917] py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                      Try Shade
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookLook(look)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A2E3A] hover:text-[#61222C] py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Book Look
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Look Detail Modal */}
      {activeLook && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="look-modal-title"
          onClick={() => setActiveLook(null)}
        >
          <div
            className="bg-[#FAF8F5] border border-[#E5DEC9] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[4/3] md:aspect-auto md:h-full bg-[#F2EDE6]">
              {activeLook.image ? (
                <SalonImage
                  src={activeLook.image}
                  alt={activeLook.title}
                  fallbackTitle={activeLook.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <SpecimenPlate look={activeLook} />
              )}
            </div>

            <div className="p-6 md:p-7 flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#57534E]">
                      {activeLook.style} · {activeLook.artistName}
                    </p>
                    <h3
                      id="look-modal-title"
                      className="mt-1 font-serif text-2xl font-medium text-[#1C1917]"
                    >
                      {activeLook.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveLook(null)}
                    aria-label="Close look details"
                    className="p-2 -m-2 text-[#57534E] hover:text-[#1C1917] rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="mt-4 text-sm text-[#57534E] leading-relaxed">{activeLook.notes}</p>

                <dl className="mt-5 pt-4 border-t border-[#E5DEC9] grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                  <div>
                    <dt className="text-[#57534E]">Shape & Length</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1917]">
                      {activeLook.shape} · {activeLook.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#57534E]">Shade Formula</dt>
                    <dd className="mt-0.5 font-medium text-[#1C1917] flex items-center gap-1.5">
                      <span
                        className="inline-block w-3 h-3 rounded-full border border-black/15 shrink-0"
                        style={{ backgroundColor: activeLook.shadeHex }}
                      />
                      <span className="truncate">{activeLook.shadeName}</span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#57534E]">Session Duration</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-[#1C1917]">
                      {activeLook.durationMin} min
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#57534E]">Atelier Rate</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-[#1C1917]">
                      ${activeLook.price}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onTryLook(activeLook);
                    setActiveLook(null);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#F2EDE6] text-[#1C1917] rounded-lg hover:bg-[#E7E0D5] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Palette className="w-4 h-4" aria-hidden="true" />
                  Try in Virtual Studio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onBookLook(activeLook);
                    setActiveLook(null);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#7A2E3A] text-white rounded-lg hover:bg-[#61222C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  Book This Look
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
