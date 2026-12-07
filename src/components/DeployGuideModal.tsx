import { useEffect, useState } from 'react';
import { Check, Copy, X } from 'lucide-react';

interface DeployGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GIT_COMMANDS = `git init
git add .
git commit -m "Initial commit: Porichoy Scan BD Document AI"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/porichoy-scan.git
git push -u origin main`;

export function DeployGuideModal({ isOpen, onClose }: DeployGuideModalProps) {
  const [copiedGit, setCopiedGit] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const copyCommands = async () => {
    try {
      await navigator.clipboard.writeText(GIT_COMMANDS);
      setCopiedGit(true);
      window.setTimeout(() => setCopiedGit(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="deploy-guide-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h2
              id="deploy-guide-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              GitHub &amp; Netlify Deployment Guide
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Deploy directly from GitHub to Netlify with secure Netlify Functions and environment
              variables.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deployment guide"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-6 text-sm text-slate-700">
          {/* Step 1: GitHub */}
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Step 1. Upload Project to GitHub
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              Ensure <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">.env</code>{' '}
              is never committed (already ignored in <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">.gitignore</code>), then push to a new GitHub repository:
            </p>
            <div className="mt-2.5 relative rounded-xl bg-slate-900 p-3.5 text-xs font-mono text-slate-100 overflow-x-auto">
              <button
                type="button"
                onClick={copyCommands}
                aria-label="Copy Git upload commands"
                className="absolute right-2.5 top-2.5 inline-flex min-h-[32px] items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-sans text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                {copiedGit ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <pre className="pr-16 leading-relaxed">{GIT_COMMANDS}</pre>
            </div>
          </div>

          {/* Step 2: Netlify Connect */}
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Step 2. Deploy GitHub Repository to Netlify
            </h3>
            <ol className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600 list-decimal pl-5">
              <li>
                Open Netlify Dashboard and select <strong>Add new site</strong> &rarr;{' '}
                <strong>Import an existing project</strong> &rarr; <strong>GitHub</strong>.
              </li>
              <li>
                Select your repository. Netlify automatically reads{' '}
                <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">netlify.toml</code>:
                Build command <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">npm run build</code>, Publish directory{' '}
                <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">dist</code>, Functions directory{' '}
                <code className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">netlify/functions</code>.
              </li>
            </ol>
          </div>

          {/* Step 3: Environment Variables */}
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Step 3. Configure Netlify Environment Variable
            </h3>
            <ol className="mt-2 space-y-1.5 text-xs sm:text-sm text-slate-600 list-decimal pl-5">
              <li>
                Go to <strong>Site configuration</strong> &rarr;{' '}
                <strong>Environment variables</strong> &rarr; <strong>Add a variable</strong>.
              </li>
              <li>
                Set Key to{' '}
                <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded font-semibold">
                  GEMINI_API_KEY
                </code>{' '}
                and Value to your Google AI Studio Gemini API key.
              </li>
              <li>
                Trigger <strong>Deploys</strong> &rarr; <strong>Trigger deploy</strong> &rarr;{' '}
                <strong>Clear cache and deploy site</strong> so Netlify Functions pick up the key.
              </li>
            </ol>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
