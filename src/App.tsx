import { useEffect, useState } from 'react';
import { Header } from './components/Header.tsx';
import { UploadPanel } from './components/UploadPanel.tsx';
import { ResultsPanel } from './components/ResultsPanel.tsx';
import { SupportedDocsSection } from './components/SupportedDocsSection.tsx';
import { PrivacySection } from './components/PrivacySection.tsx';
import { DeployGuideModal } from './components/DeployGuideModal.tsx';
import type {
  BirthCertificateData,
  DocumentType,
  NidFrontData,
  RecognitionResult,
} from './types/document.ts';
import type { ProcessedImage } from './utils/imageProcessor.ts';
import {
  prepareImageForUpload,
  rotateImage90Degrees,
} from './utils/imageProcessor.ts';

export default function App() {
  const [documentType, setDocumentType] = useState<DocumentType>('nid_front');
  const [selectedImage, setSelectedImage] = useState<ProcessedImage | null>(null);
  const [result, setResult] = useState<RecognitionResult | null>(null);
  const [isPreparingImage, setIsPreparingImage] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [imageInputError, setImageInputError] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [isDeployGuideOpen, setIsDeployGuideOpen] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSelectDocumentType = (nextType: DocumentType) => {
    setDocumentType(nextType);
    setResult(null);
    setErrorMessage(null);
  };

  const handleFileSelected = async (file: File) => {
    setImageInputError(null);
    setErrorMessage(null);
    setResult(null);
    setIsPreparingImage(true);

    try {
      const prepared = await prepareImageForUpload(file);
      setSelectedImage(prepared);
    } catch (err) {
      setSelectedImage(null);
      setImageInputError(
        err instanceof Error ? err.message : 'Unable to process the selected image.',
      );
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleRotateImage = async () => {
    if (!selectedImage || isProcessing) {
      return;
    }
    setIsPreparingImage(true);
    setImageInputError(null);
    try {
      const rotated = await rotateImage90Degrees(selectedImage);
      setSelectedImage(rotated);
      setResult(null);
      setErrorMessage(null);
    } catch (err) {
      setImageInputError(err instanceof Error ? err.message : 'Failed to rotate image.');
    } finally {
      setIsPreparingImage(false);
    }
  };

  const handleWipeSession = () => {
    setSelectedImage(null);
    setResult(null);
    setErrorMessage(null);
    setImageInputError(null);
  };

  const handleRecognize = async () => {
    if (!selectedImage) {
      return;
    }
    if (!navigator.onLine) {
      setIsOnline(false);
      setErrorMessage(
        'You appear to be offline. Connect to the internet to run Gemini Vision recognition.',
      );
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);
    setResult(null);

    try {
      const response = await fetch('/api/recognize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          documentType,
          imageBase64: selectedImage.base64,
          mimeType: selectedImage.mimeType,
        }),
      });

      const payload = (await response.json().catch(() => null)) as
        | RecognitionResult
        | { error?: string }
        | null;

      if (!response.ok) {
        const message =
          payload && 'error' in payload && typeof payload.error === 'string'
            ? payload.error
            : `Recognition failed with status ${response.status}.`;
        throw new Error(message);
      }

      if (!payload || !('documentType' in payload)) {
        throw new Error('Unexpected response received from recognition backend.');
      }

      setResult(payload);
    } catch (err) {
      const fallback =
        !navigator.onLine
          ? 'Network connection lost. Please reconnect to the internet and try again.'
          : 'Failed to recognize document. Please ensure your connection is active and try again.';
      setErrorMessage(err instanceof Error && err.message ? err.message : fallback);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateNidField = (key: keyof NidFrontData, value: string) => {
    setResult((prev) => {
      if (!prev || !prev.nidFront) {
        return prev;
      }
      return {
        ...prev,
        nidFront: {
          ...prev.nidFront,
          [key]: value || null,
        },
      };
    });
  };

  const handleUpdateBirthField = (key: keyof BirthCertificateData, value: string) => {
    setResult((prev) => {
      if (!prev || !prev.birthCertificate) {
        return prev;
      }
      return {
        ...prev,
        birthCertificate: {
          ...prev.birthCertificate,
          [key]: value || null,
        },
      };
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header onOpenDeployGuide={() => setIsDeployGuideOpen(true)} />

      <main id="scanner" className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        {/* Hero / Workspace Intro */}
        <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Bangladesh NID &amp; Birth Certificate Scanner
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              Online-only Gemini Vision AI extraction for Bangladesh National ID front-side cards
              and Birth Registration Certificates. All data stays strictly in temporary memory.
            </p>
          </div>

          <div className="text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
            {isOnline ? (
              <span className="text-emerald-700">Online mode active · Gemini Vision ready</span>
            ) : (
              <span className="text-rose-700">Offline · Internet connection required</span>
            )}
          </div>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5">
            <UploadPanel
              documentType={documentType}
              onSelectDocumentType={handleSelectDocumentType}
              selectedImage={selectedImage}
              onFileSelected={handleFileSelected}
              onRotateImage={handleRotateImage}
              onClearImage={handleWipeSession}
              onRecognize={handleRecognize}
              isProcessing={isProcessing}
              isPreparingImage={isPreparingImage}
              isOnline={isOnline}
              imageInputError={imageInputError}
            />
          </div>

          <div className="lg:col-span-7">
            <ResultsPanel
              documentType={documentType}
              result={result}
              isProcessing={isProcessing}
              errorMessage={errorMessage}
              onUpdateNidField={handleUpdateNidField}
              onUpdateBirthField={handleUpdateBirthField}
              onWipeSession={handleWipeSession}
              onRetry={handleRecognize}
              hasImage={selectedImage !== null}
            />
          </div>
        </div>

        <SupportedDocsSection />
        <PrivacySection />
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-5 sm:px-6 lg:px-8 text-xs text-slate-500">
          <p>
            Porichoy Scan · Online-only Gemini Vision AI · No database or personal data storage
          </p>
          <button
            type="button"
            onClick={() => setIsDeployGuideOpen(true)}
            className="font-medium text-slate-700 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
          >
            GitHub &amp; Netlify Deployment Instructions
          </button>
        </div>
      </footer>

      <DeployGuideModal
        isOpen={isDeployGuideOpen}
        onClose={() => setIsDeployGuideOpen(false)}
      />
    </div>
  );
}
