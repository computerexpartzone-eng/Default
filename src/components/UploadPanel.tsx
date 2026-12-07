import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import {
  Camera,
  FileImage,
  Loader2,
  RotateCw,
  ScanText,
  Trash2,
  Upload,
  WifiOff,
} from 'lucide-react';
import type { DocumentType } from '../types/document.ts';
import type { ProcessedImage } from '../utils/imageProcessor.ts';

interface UploadPanelProps {
  documentType: DocumentType;
  onSelectDocumentType: (type: DocumentType) => void;
  selectedImage: ProcessedImage | null;
  onFileSelected: (file: File) => void;
  onRotateImage: () => void;
  onClearImage: () => void;
  onRecognize: () => void;
  isProcessing: boolean;
  isPreparingImage: boolean;
  isOnline: boolean;
  imageInputError: string | null;
}

export function UploadPanel({
  documentType,
  onSelectDocumentType,
  selectedImage,
  onFileSelected,
  onRotateImage,
  onClearImage,
  onRecognize,
  isProcessing,
  isPreparingImage,
  isOnline,
  imageInputError,
}: UploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      onFileSelected(file);
    }
  };

  return (
    <section
      aria-label="Document capture and upload"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      {/* Document Mode Segmented Control */}
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">
          1. Select Document Type
        </label>
        <div
          role="tablist"
          aria-label="Document type"
          className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={documentType === 'nid_front'}
            onClick={() => onSelectDocumentType('nid_front')}
            disabled={isProcessing}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              documentType === 'nid_front'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            NID (Front Side)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={documentType === 'birth_certificate'}
            onClick={() => onSelectDocumentType('birth_certificate')}
            disabled={isProcessing}
            className={`min-h-[44px] rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
              documentType === 'birth_certificate'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Birth Certificate
          </button>
        </div>

        <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
          {documentType === 'nid_front'
            ? 'Front side of Bangladesh NID (Smart Card or Laminated NID) only. Back-side images are rejected.'
            : 'Bangladesh Birth Registration Certificate (জন্ম নিবন্ধন সনদ / BDRIS) in Bangla or bilingual format.'}
        </p>
      </div>

      {/* Hidden inputs for gallery/desktop and Android rear camera */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Choose document image from device"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Capture document photo with camera"
      />

      {/* Upload / Preview Surface */}
      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-slate-900">
            2. Capture or Upload Image
          </span>
          {selectedImage && (
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {selectedImage.width} × {selectedImage.height}px
            </span>
          )}
        </div>

        {!selectedImage ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-5 sm:p-6 text-center transition-colors ${
              isDragging
                ? 'border-emerald-600 bg-emerald-50/50'
                : 'border-slate-300 bg-slate-50/60'
            }`}
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-slate-200 text-emerald-700 mb-3">
              {isPreparingImage ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <FileImage className="h-6 w-6" aria-hidden="true" />
              )}
            </div>

            <p className="text-sm font-medium text-slate-900">
              {isPreparingImage
                ? 'Preparing image in memory...'
                : 'Drop a clear photo here, or select from device'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              JPEG, PNG, or WebP · Processed in memory only
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={isPreparingImage || isProcessing}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Camera className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>Take Photo</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isPreparingImage || isProcessing}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <Upload className="h-4 w-4 text-slate-700 shrink-0" aria-hidden="true" />
                <span>Choose Image</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
            <div className="relative flex items-center justify-center bg-slate-900/5 p-3">
              <img
                src={selectedImage.dataUrl}
                alt={`Uploaded preview for ${
                  documentType === 'nid_front'
                    ? 'Bangladesh NID front side'
                    : 'Bangladesh Birth Registration Certificate'
                }`}
                referrerPolicy="no-referrer"
                className="max-h-[300px] w-auto max-w-full rounded-lg object-contain shadow-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-white px-3 py-2.5">
              <span className="text-xs text-slate-600 truncate max-w-[160px] sm:max-w-[200px]">
                {selectedImage.fileName}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onRotateImage}
                  disabled={isProcessing || isPreparingImage}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  aria-label="Rotate image 90 degrees clockwise"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rotate</span>
                </button>
                <button
                  type="button"
                  onClick={onClearImage}
                  disabled={isProcessing}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
                  aria-label="Remove uploaded image"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {imageInputError && (
          <p role="alert" className="mt-2.5 text-xs font-medium text-rose-700">
            {imageInputError}
          </p>
        )}
      </div>

      {/* Offline Block or Primary Recognize Action */}
      <div className="mt-5">
        {!isOnline && (
          <div
            role="status"
            className="mb-3 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"
          >
            <WifiOff className="h-4 w-4 shrink-0 mt-0.5 text-rose-700" aria-hidden="true" />
            <span>
              Internet connection is required. This application uses online Gemini Vision AI only
              and has no offline OCR mode.
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={onRecognize}
          disabled={!isOnline || !selectedImage || isProcessing || isPreparingImage}
          className="inline-flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
              <span>Recognizing Document Online...</span>
            </>
          ) : (
            <>
              <ScanText className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Recognize with Gemini Vision</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}
