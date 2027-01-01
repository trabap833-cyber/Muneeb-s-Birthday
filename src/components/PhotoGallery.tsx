import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Pencil,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DEFAULT_PHOTOS, MEMORY_MILESTONES, type MemoryPhoto } from '../data/memories';

const STORAGE_KEY = 'm_muneeb_birthday_gallery_v3';

function loadInitialPhotos(): MemoryPhoto[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return DEFAULT_PHOTOS;
}

// Client-side image compression so uploaded photos fit safely inside localStorage
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 960;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const ACCENT_RING: Record<MemoryPhoto['accent'], string> = {
  pink: 'from-pink-500/25 via-purple-500/15 to-transparent border-pink-400/25 hover:border-pink-400/60',
  purple: 'from-purple-500/25 via-indigo-500/15 to-transparent border-purple-400/25 hover:border-purple-400/60',
  blue: 'from-cyan-500/25 via-blue-500/15 to-transparent border-cyan-400/25 hover:border-cyan-400/60',
};

export function PhotoGallery() {
  const [photos, setPhotos] = useState<MemoryPhoto[]>(() => loadInitialPhotos());
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Editor form fields
  const [formTitle, setFormTitle] = useState('');
  const [formCaption, setFormCaption] = useState('');
  const [formYear, setFormYear] = useState('');
  const [formSrc, setFormSrc] = useState('');
  const [formAccent, setFormAccent] = useState<MemoryPhoto['accent']>('pink');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const persistPhotos = (next: MemoryPhoto[]) => {
    setPhotos(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setNotice(null);
    } catch {
      setNotice('Photo added for this session (browser storage is nearly full).');
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormCaption('');
    setFormYear('Best Moment');
    setFormSrc('');
    setFormAccent('pink');
    setEditorOpen(true);
  };

  const openEditModal = (photo: MemoryPhoto) => {
    setEditingId(photo.id);
    setFormTitle(photo.title);
    setFormCaption(photo.caption);
    setFormYear(photo.year);
    setFormSrc(photo.src);
    setFormAccent(photo.accent);
    setEditorOpen(true);
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setFormSrc(dataUrl);
      setNotice(null);
    } catch {
      setNotice('Please choose a valid image file (JPG, PNG, or WebP).');
    }
    e.target.value = '';
  };

  const handleSavePhoto = (e: FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim() || 'Favorite Memory';
    const caption = formCaption.trim() || 'One for the birthday hall of fame! 😂';
    const year = formYear.trim() || 'Classic';

    if (editingId) {
      const next = photos.map((p) =>
        p.id === editingId
          ? {
              ...p,
              title,
              caption,
              year,
              src: formSrc.trim(),
              isPlaceholder: !formSrc.trim(),
              accent: formAccent,
            }
          : p
      );
      setFailedImages((prev) => ({ ...prev, [editingId]: false }));
      persistPhotos(next);
    } else {
      const newPhoto: MemoryPhoto = {
        id: `photo-${Date.now()}`,
        title,
        caption,
        year,
        src: formSrc.trim(),
        isPlaceholder: !formSrc.trim(),
        accent: formAccent,
      };
      persistPhotos([newPhoto, ...photos]);
    }
    setEditorOpen(false);
  };

  const handleDeletePhoto = (id: string) => {
    const next = photos.filter((p) => p.id !== id);
    persistPhotos(next.length > 0 ? next : DEFAULT_PHOTOS);
    setLightboxIndex(null);
  };

  const handleResetDefaults = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setFailedImages({});
    setPhotos(DEFAULT_PHOTOS);
    setNotice('Gallery restored to default cards.');
    window.setTimeout(() => setNotice(null), 2800);
  };

  // Lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + photos.length) % photos.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, photos.length]);

  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <section id="gallery" className="relative py-20 sm:py-28 px-5 sm:px-8 max-w-6xl mx-auto">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <p className="text-sm font-medium text-cyan-300 mb-2">
            Photo Gallery & Hall of Fame
          </p>
          <h2 className="font-display font-extrabold text-[clamp(1.9rem,4.5vw,3.1rem)] leading-tight text-white text-balance">
            LEGENDARY MOMENTS 📸
          </h2>
          <p className="mt-2.5 text-base text-slate-300 max-w-xl">
            Tap Add Photo anytime to add more real memories of M MUNEEB — changes save right in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl font-semibold text-sm text-slate-950 bg-gradient-to-r from-cyan-300 to-purple-300 hover:brightness-110 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
          >
            <ImagePlus className="w-4 h-4" />
            Add Photo
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl font-medium text-sm text-slate-200 bg-white/5 hover:bg-white/10 border border-white/15 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {notice && (
        <p className="mb-6 text-sm text-cyan-200 bg-cyan-500/10 border border-cyan-400/25 rounded-xl px-4 py-3">
          {notice}
        </p>
      )}

      {/* Photo Grid */}
      <div
        className={
          photos.length === 1
            ? 'max-w-lg mx-auto'
            : photos.length === 2
              ? 'grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-7 max-w-4xl mx-auto'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7'
        }
      >
        {photos.map((photo, index) => {
          const showFallback = !photo.src || failedImages[photo.id];
          return (
            <article
              key={photo.id}
              className={`group flex flex-col rounded-3xl bg-[#120d26]/90 border overflow-hidden transition-all duration-300 hover:-translate-y-1.5 ${ACCENT_RING[photo.accent]}`}
            >
              {/* Image frame / Lightbox trigger */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#171133]">
                {!showFallback ? (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`View ${photo.title} in full screen`}
                    className="block w-full h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cyan-300"
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [photo.id]: true }))
                      }
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                        photo.id === 'photo-muneeb-hero' ? 'object-[50%_48%]' : 'object-center'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090714]/75 via-transparent to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openEditModal(photo)}
                    className={`w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br ${ACCENT_RING[photo.accent]} cursor-pointer hover:brightness-110 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-pink-300`}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-3">
                      <Camera className="w-7 h-7 text-cyan-200" />
                    </div>
                    <p className="font-display font-bold text-base text-white">
                      Tap to Add Photo
                    </p>
                    <p className="mt-1 text-xs text-slate-300">
                      JPG, PNG, or paste an image link
                    </p>
                  </button>
                )}

                {/* Quick Replace / Edit Action */}
                <button
                  type="button"
                  onClick={() => openEditModal(photo)}
                  aria-label={`Edit or replace ${photo.title}`}
                  className="absolute top-3 right-3 min-h-[40px] min-w-[40px] px-3 rounded-xl bg-[#090714]/80 backdrop-blur-md border border-white/20 text-xs font-medium text-white flex items-center gap-1.5 hover:bg-pink-500 hover:border-pink-300 transition-colors cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{showFallback ? 'Add' : 'Replace'}</span>
                </button>
              </div>

              {/* Caption Area */}
              <div className="flex-1 flex flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                  <span>{photo.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>Memory {index + 1}</span>
                </div>
                <h3 className="font-display font-bold text-lg text-white">
                  {photo.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {photo.caption}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Memories Timeline Section */}
      <div className="mt-24 pt-16 border-t border-white/10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-sm font-medium text-pink-300 mb-2">
            Our Friendship Timeline
          </p>
          <h3 className="font-display font-extrabold text-[clamp(1.65rem,3.8vw,2.5rem)] text-white">
            Unforgettable Memories Together
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {MEMORY_MILESTONES.map((item) => (
            <div
              key={item.id}
              className="rounded-3xl bg-[#120d26]/75 border border-white/10 p-6 sm:p-7 flex items-start gap-4 hover:border-purple-400/45 transition-colors"
            >
              <div
                aria-hidden="true"
                className="shrink-0 w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500/25 via-purple-500/25 to-cyan-500/25 border border-white/15 flex items-center justify-center text-2xl"
              >
                {item.emoji}
              </div>
              <div>
                <p className="text-xs font-medium text-cyan-300 mb-1">{item.chapter}</p>
                <h4 className="font-display font-bold text-lg text-white">{item.title}</h4>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-[#05030b]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl rounded-3xl bg-[#120d26] border border-purple-400/35 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close photo viewer"
              className="absolute top-3 right-3 z-20 min-h-[44px] min-w-[44px] rounded-full bg-[#090714]/80 border border-white/20 text-white flex items-center justify-center hover:bg-pink-500 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative bg-black flex items-center justify-center max-h-[65vh] overflow-hidden">
              {activePhoto.src && !failedImages[activePhoto.id] ? (
                <img
                  src={activePhoto.src}
                  alt={activePhoto.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-full object-contain"
                />
              ) : (
                <div className="py-24 flex flex-col items-center text-slate-300">
                  <Camera className="w-12 h-12 mb-3 text-cyan-300" />
                  <p className="text-sm">No photo uploaded for this card yet.</p>
                </div>
              )}

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-[#090714]/75 border border-white/20 text-white flex items-center justify-center hover:bg-purple-500 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-[#090714]/75 border border-white/20 text-white flex items-center justify-center hover:bg-purple-500 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-cyan-300 mb-1">
                  {activePhoto.year} · {lightboxIndex + 1} of {photos.length}
                </p>
                <h3 className="font-display font-bold text-xl text-white">
                  {activePhoto.title}
                </h3>
                <p className="mt-1 text-sm text-slate-300">{activePhoto.caption}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  openEditModal(activePhoto);
                }}
                className="shrink-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium text-white transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                Edit Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Replace Photo Modal */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? 'Replace or Edit Photo' : 'Add New Photo'}
          className="fixed inset-0 z-50 bg-[#05030b]/88 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setEditorOpen(false)}
        >
          <form
            onSubmit={handleSavePhoto}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-[#120d26] border border-purple-400/35 p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-4 mb-5">
              <h3 className="font-display font-bold text-xl text-white">
                {editingId ? 'Replace or Edit Photo' : 'Add a Memory Photo'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* File upload preview */}
            <div className="mb-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-2xl border-2 border-dashed border-cyan-400/45 bg-cyan-500/5 hover:bg-cyan-500/10 p-5 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {formSrc ? (
                  <img
                    src={formSrc}
                    alt="Preview"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-44 object-cover rounded-xl mb-1"
                  />
                ) : (
                  <Upload className="w-7 h-7 text-cyan-300" />
                )}
                <span className="text-sm font-semibold text-white">
                  {formSrc ? 'Choose a Different Photo' : 'Upload Photo from Phone or PC'}
                </span>
                <span className="text-xs text-slate-400">
                  Automatically resized so it loads fast on mobile
                </span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Or paste image URL (optional)
                </label>
                <input
                  type="url"
                  value={formSrc.startsWith('data:') ? '' : formSrc}
                  onChange={(e) => setFormSrc(e.target.value)}
                  placeholder="https://..."
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#090714] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Title
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Epic Day Out"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#090714] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Moment Label
                  </label>
                  <input
                    type="text"
                    value={formYear}
                    onChange={(e) => setFormYear(e.target.value)}
                    placeholder="2026 / Road Trip"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-[#090714] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Funny Caption
                </label>
                <textarea
                  rows={2}
                  value={formCaption}
                  onChange={(e) => setFormCaption(e.target.value)}
                  placeholder="Write a hilarious caption for M MUNEEB..."
                  className="w-full px-4 py-3 rounded-xl bg-[#090714] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-400 resize-none"
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">
                  Frame Glow Color
                </span>
                <div className="flex items-center gap-2">
                  {(['pink', 'purple', 'blue'] as const).map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormAccent(color)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold capitalize border transition-all cursor-pointer ${
                        formAccent === color
                          ? color === 'pink'
                            ? 'bg-pink-500/30 border-pink-400 text-white'
                            : color === 'purple'
                              ? 'bg-purple-500/30 border-purple-400 text-white'
                              : 'bg-cyan-500/30 border-cyan-400 text-white'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              {editingId ? (
                <button
                  type="button"
                  onClick={() => {
                    handleDeletePhoto(editingId);
                    setEditorOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/30 text-sm font-medium text-rose-200 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-6 rounded-xl font-semibold text-sm text-slate-950 bg-gradient-to-r from-pink-400 via-purple-300 to-cyan-300 hover:brightness-110 cursor-pointer"
                >
                  Save Photo
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
