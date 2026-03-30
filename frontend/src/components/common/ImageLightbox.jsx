import { useEffect } from 'react';

const ImageLightbox = ({ isOpen, imageUrl, altText, onClose }) => {
  useEffect(() => {
    if (!isOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div className="relative max-h-[92vh] w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute right-2 top-2 z-10 rounded-md bg-black/70 px-3 py-1 text-sm font-medium text-white hover:bg-black"
        >
          Close
        </button>

        <img
          src={imageUrl}
          alt={altText}
          className="max-h-[92vh] w-full rounded-lg object-contain"
        />
      </div>
    </div>
  );
};

export default ImageLightbox;
