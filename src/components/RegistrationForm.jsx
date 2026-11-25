import { useState, useEffect } from 'react';
import { EVENT_DATA } from '../data/eventData';
import { supabase } from '../lib/supabase';
import {
  Check,
  Copy,
  Upload,
  Info,
  ArrowRight,
  RotateCcw,
  X,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import Reveal from './Reveal';

const ALLOWED_IMAGE_TYPES = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
};

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function buildScreenshotPath(ext) {
  const token = Math.random().toString(36).slice(2, 8);
  return `proof-${Date.now()}-${token}.${ext}`;
}

function formatSupabaseError(stage, error) {
  if (!error) return `${stage} failed with an unknown error.`;
  const code = error.code || error.statusCode || error.status;
  const parts = [
    `${stage}${code ? ` (${code})` : ''}: ${error.message || 'Unknown error'}`,
  ];
  if (error.details) parts.push(error.details);
  if (error.hint) parts.push(`Hint: ${error.hint}`);
  return parts.join(' — ');
}

function validateForm(formData, screenshot) {
  const errors = {};
  const fullName = formData.fullName.trim();
  const email = formData.email.trim();
  const phone = formData.phone.trim();
  const digitsOnly = phone.replace(/\D/g, '');
  const ageRaw = formData.age.toString().trim();
  const age = Number(ageRaw);

  if (!fullName) {
    errors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    errors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email) || email.length > 254) {
    errors.email = 'Enter a valid email address (e.g. priya@example.com).';
  }

  if (!phone) {
    errors.phone = 'WhatsApp number is required.';
  } else if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    errors.phone = 'Enter a valid 10 to 15 digit WhatsApp number.';
  }

  if (!ageRaw) {
    errors.age = 'Age is required.';
  } else if (!Number.isInteger(age) || age < 10 || age > 80) {
    errors.age = 'Age must be a whole number between 10 and 80.';
  }

  if (!screenshot) {
    errors.screenshot = 'Payment screenshot is required. Please upload your payment proof.';
  } else if (!ALLOWED_IMAGE_TYPES[screenshot.type]) {
    errors.screenshot = `Unsupported file type "${screenshot.type || 'unknown'}". Upload PNG, JPG, or WEBP only.`;
  } else if (screenshot.size > MAX_FILE_BYTES) {
    const mb = (screenshot.size / (1024 * 1024)).toFixed(2);
    errors.screenshot = `File size is ${mb} MB. Maximum allowed is 5 MB.`;
  }

  const order = ['fullName', 'email', 'phone', 'age', 'screenshot'];
  const firstInvalidKey = order.find((key) => Boolean(errors[key])) || null;

  return { errors, firstInvalidKey, normalized: { fullName, email, phone, age } };
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs font-medium text-red-600 flex items-center gap-1.5 mt-1">
      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
      <span>{message}</span>
    </p>
  );
}

const INPUT_FIELDS = [
  {
    name: 'fullName',
    label: 'Full Name',
    type: 'text',
    placeholder: 'Priya Sharma',
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'priya@example.com',
  },
  {
    name: 'phone',
    label: 'WhatsApp Number',
    type: 'tel',
    placeholder: '9876543210',
    hint: 'All event updates will be sent here.',
  },
  {
    name: 'age',
    label: 'Age',
    type: 'number',
    placeholder: 'e.g. 28',
    min: 10,
    max: 80,
  },
];

export default function RegistrationForm() {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    age: '',
  });

  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState(null);

  const upiId = 'n.fatima2645-1@okhdfcbank';

  useEffect(() => {
    return () => {
      if (screenshotPreview) {
        URL.revokeObjectURL(screenshotPreview);
      }
    };
  }, [screenshotPreview]);

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (errorMsg) setErrorMsg('');
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const clearScreenshot = () => {
    if (screenshotPreview) {
      URL.revokeObjectURL(screenshotPreview);
    }
    setScreenshot(null);
    setScreenshotPreview(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      setFieldErrors((prev) => ({
        ...prev,
        screenshot: `Unsupported file type "${file.type || 'unknown'}". Upload PNG, JPG, or WEBP only.`,
      }));
      e.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      setFieldErrors((prev) => ({
        ...prev,
        screenshot: `File size is ${mb} MB. Maximum allowed is 5 MB.`,
      }));
      e.target.value = '';
      return;
    }

    clearScreenshot();
    clearFieldError('screenshot');
    setScreenshot(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyReference = () => {
    if (!submittedSummary?.referenceId) return;
    navigator.clipboard.writeText(submittedSummary.referenceId);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2500);
  };

  const focusInvalidField = (key) => {
    const elementId = key === 'screenshot' ? 'screenshot-upload-label' : `form-${key}`;
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof el.focus === 'function' && key !== 'screenshot') {
        el.focus({ preventScroll: true });
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const { errors, firstInvalidKey, normalized } = validateForm(formData, screenshot);

    if (firstInvalidKey) {
      setFieldErrors(errors);
      const count = Object.keys(errors).length;
      setErrorMsg(
        `Please fix ${count === 1 ? 'the highlighted field' : `the ${count} highlighted fields`} above before submitting.`
      );
      focusInvalidField(firstInvalidKey);
      return;
    }

    if (!supabase) {
      const missing = [];
      if (!import.meta.env.VITE_SUPABASE_URL) missing.push('VITE_SUPABASE_URL');
      if (!import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) missing.push('VITE_SUPABASE_PUBLISHABLE_KEY');
      setErrorMsg(
        `Supabase client is not initialized — missing environment variable(s): ${missing.join(', ')}. Restart the dev server after updating .env.local.`
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setFieldErrors({});

    try {
      const ext = ALLOWED_IMAGE_TYPES[screenshot.type];
      const filePath = buildScreenshotPath(ext);

      const { error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(filePath, screenshot, {
          upsert: false,
          contentType: screenshot.type,
        });

      if (uploadError) {
        throw new Error(formatSupabaseError('Storage upload failed', uploadError));
      }

      const { data: generatedRef, error: rpcError } = await supabase.rpc(
        'register_participant',
        {
          p_full_name: normalized.fullName,
          p_email: normalized.email,
          p_phone: normalized.phone,
          p_age: normalized.age,
          p_screenshot_path: filePath,
        }
      );

      if (rpcError) {
        throw new Error(formatSupabaseError('Registration save failed', rpcError));
      }

      if (!generatedRef) {
        throw new Error('Registration saved, but no Reference ID was returned.');
      }

      setSubmittedSummary({
        referenceId: generatedRef,
        fullName: normalized.fullName,
        email: normalized.email,
        phone: normalized.phone,
        age: normalized.age,
        screenshotName: screenshot.name,
      });

      const registerSection = document.getElementById('register');
      if (registerSection) {
        registerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unexpected network or server error occurred.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Confirmation screen ── */
  if (submittedSummary) {
    return (
      <section id="register" className="bg-zinc-50 py-20 sm:py-24 border-t border-zinc-200">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-6">
          {/* Green Success Tick */}
          <div className="w-16 h-16 rounded-full bg-emerald-500 ring-8 ring-emerald-100 flex items-center justify-center mx-auto shadow-sm">
            <Check className="w-8 h-8 text-white stroke-[3]" />
          </div>

          <div className="space-y-2">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-emerald-600">
              Registration Received
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
              You&rsquo;re Registered, {submittedSummary.fullName.split(' ')[0]}!
            </h2>
            <p className="text-sm text-zinc-600 max-w-md mx-auto leading-relaxed">
              Your details and payment proof have been recorded safely. Event updates and verification confirmation will be sent to your WhatsApp and Email.
            </p>
          </div>

          {/* Summary Receipt Card */}
          <div className="border-2 border-zinc-300 rounded-md bg-white overflow-hidden text-left shadow-xs">
            {/* Dark Reference Header Strip */}
            <div className="bg-zinc-950 px-5 py-4 flex items-center justify-between gap-4">
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Reference ID
                </span>
                <span className="block text-lg sm:text-xl font-black font-mono text-yellow-400 tracking-wider mt-0.5">
                  {submittedSummary.referenceId}
                </span>
              </div>
              <button
                id="copy-ref-btn"
                type="button"
                onClick={handleCopyReference}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-yellow-400 text-zinc-200 hover:text-black rounded-md text-xs font-semibold transition-colors duration-200 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedRef ? 'Copied!' : 'Copy ID'}</span>
              </button>
            </div>

            {/* Detail Rows */}
            <div className="divide-y divide-zinc-100 text-sm">
              {[
                ['Participant Name', submittedSummary.fullName],
                ['WhatsApp Number', submittedSummary.phone],
                ['Email Address', submittedSummary.email],
                ['Age', `${submittedSummary.age} Years`],
                ['Event Date', EVENT_DATA.date],
                ['Reporting & Schedule', EVENT_DATA.time],
                ['Venue', EVENT_DATA.venue],
              ].map(([label, value]) => (
                <div key={label} className="flex items-start justify-between gap-4 px-5 py-3">
                  <span className="text-zinc-500 flex-shrink-0">{label}</span>
                  <span className="font-semibold text-zinc-900 text-right break-all">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

       

          <button
            id="register-another-btn"
            type="button"
            onClick={() => {
              setSubmittedSummary(null);
              setErrorMsg('');
              setFieldErrors({});
              setCopiedRef(false);
              clearScreenshot();
              setFormData({ fullName: '', email: '', phone: '', age: '' });
            }}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-white text-zinc-900 hover:bg-black hover:text-white border border-zinc-300 hover:border-black rounded-md text-sm font-medium transition-all duration-300 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Register Another Participant</span>
          </button>
        </div>
      </section>
    );
  }

  /* ── Main Form ── */
  return (
    <section id="register" className="bg-zinc-50 border-t border-zinc-200 py-20 overflow-hidden">
      <Reveal>
        <div className="text-center mb-12 px-4">
          <p className="text-xs font-semibold text-yellow-600 uppercase tracking-widest mb-1">
            Participant Registration
          </p>
          <h2 className="text-3xl font-bold text-zinc-900">Register for {EVENT_DATA.name}</h2>
          <p className="text-sm text-zinc-500 mt-2">
            {EVENT_DATA.organizer} · {EVENT_DATA.date}
          </p>
        </div>
      </Reveal>

      <div className="max-w-3xl mx-auto px-4 sm:px-8">
        <form onSubmit={handleSubmit} noValidate className="space-y-8">

          {/* ── Card: Runner Info ── */}
          <Reveal delay={100}>
            <div className="bg-white border-2 border-zinc-300 rounded-md overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-100">
                <p className="text-[11px] font-bold text-yellow-600 uppercase tracking-widest mb-0.5">Step 1 of 2</p>
                <h3 className="text-base font-semibold text-zinc-900">Runner Information</h3>
              </div>
              <div className="px-6 py-6 space-y-5">
                {INPUT_FIELDS.map((field) => {
                  const err = fieldErrors[field.name];
                  return (
                    <div key={field.name} className="space-y-1.5">
                      <label htmlFor={`form-${field.name}`} className="block text-sm font-medium text-zinc-700">
                        {field.label} <span className="text-red-500">*</span>
                      </label>
                      <input
                        id={`form-${field.name}`}
                        name={field.name}
                        type={field.type}
                        required
                        min={field.min}
                        max={field.max}
                        placeholder={field.placeholder}
                        value={formData[field.name]}
                        onChange={handleInputChange}
                        aria-invalid={Boolean(err)}
                        aria-describedby={err ? `error-${field.name}` : undefined}
                        className={`w-full h-12 px-4 border rounded-md text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 transition-colors duration-200 ${
                          err
                            ? 'border-red-500 bg-red-50/40 focus:ring-red-400 focus:border-red-500'
                            : 'border-zinc-300 bg-white focus:ring-yellow-400 focus:border-transparent'
                        }`}
                      />
                      <FieldError id={`error-${field.name}`} message={err} />
                      {!err && field.hint && (
                        <p className="text-xs text-zinc-400">{field.hint}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* ── Card: Payment ── */}
          <Reveal delay={100}>
            <div className="bg-white border-2 border-zinc-300 rounded-md overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-100">
                <p className="text-[11px] font-bold text-yellow-600 uppercase tracking-widest mb-0.5">Step 2 of 2</p>
                <h3 className="text-base font-semibold text-zinc-900">Payment & Proof</h3>
              </div>
              <div className="px-6 py-6 space-y-6">

                {/* Fee Notice */}
                <div className="flex gap-3 p-3 border border-zinc-200 bg-zinc-50 rounded-md text-sm text-zinc-600">
                  <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-zinc-400" />
                  <span>
                    Scan the QR or copy the UPI ID below to pay, then upload your payment screenshot before submitting.
                  </span>
                </div>

                {/* QR */}
                <div className="flex flex-col items-center gap-3">
                  <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Scan to Pay</p>
                  <img src="/payment-qr.jpg" alt="Payment QR Code" className="w-72 object-contain" />
                  <div className="flex w-full max-w-xs border border-zinc-300 rounded-md overflow-hidden">
                    <span className="flex-1 font-mono text-sm text-zinc-700 px-3 py-2 bg-white truncate">
                      {upiId}
                    </span>
                    <button
                      type="button"
                      id="copy-upi-btn"
                      onClick={handleCopyUpi}
                      className="flex items-center gap-1.5 px-3 py-2 bg-zinc-100 text-zinc-800 hover:bg-black hover:text-yellow-400 border-l border-zinc-300 text-xs font-medium transition-all duration-300 flex-shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copied ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* Screenshot Upload (Mandatory) */}
                <div className="space-y-1.5">
                  <label htmlFor="form-screenshot" className="block text-sm font-medium text-zinc-700">
                    Payment Screenshot <span className="text-red-500">*</span>
                  </label>

                  {screenshotPreview ? (
                    <div
                      className={`border rounded-md flex items-center gap-3 p-3 ${
                        fieldErrors.screenshot ? 'border-red-500 bg-red-50/40' : 'border-zinc-200 bg-white'
                      }`}
                    >
                      <img
                        src={screenshotPreview}
                        alt="Preview"
                        className="w-12 h-12 object-cover rounded-md border border-zinc-200"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-800 truncate">{screenshot.name}</p>
                        <p className="text-xs text-zinc-400">{(screenshot.size / 1024).toFixed(1)} KB</p>
                      </div>
                      <button
                        id="remove-screenshot-btn"
                        type="button"
                        onClick={() => {
                          clearScreenshot();
                          clearFieldError('screenshot');
                        }}
                        className="flex items-center gap-1 text-xs text-zinc-600 hover:text-white hover:bg-black border border-zinc-200 hover:border-black px-2.5 py-1 rounded-md font-medium transition-all duration-300 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  ) : (
                    <label
                      id="screenshot-upload-label"
                      htmlFor="form-screenshot"
                      className={`border-2 border-dashed rounded-md flex flex-col items-center gap-2 py-8 cursor-pointer transition-colors duration-200 ${
                        fieldErrors.screenshot
                          ? 'border-red-500 bg-red-50/50 hover:border-red-600'
                          : 'border-zinc-300 bg-white hover:border-zinc-400'
                      }`}
                    >
                      <Upload className={`w-5 h-5 stroke-[1.5] ${fieldErrors.screenshot ? 'text-red-500' : 'text-zinc-400'}`} />
                      <span className={`text-sm font-medium ${fieldErrors.screenshot ? 'text-red-700' : 'text-zinc-600'}`}>
                        Click to upload payment screenshot
                      </span>
                      <span className={`text-xs ${fieldErrors.screenshot ? 'text-red-500' : 'text-zinc-400'}`}>
                        Required · PNG, JPG, WEBP up to 5MB
                      </span>
                      <input
                        id="form-screenshot"
                        type="file"
                        required
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  )}

                  <FieldError id={`error-screenshot`} message={fieldErrors.screenshot} />
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── Submit ── */}
          <Reveal delay={150} className="">
            <div className="space-y-3 pb-4">
              {errorMsg && (
                <div
                  id="form-error-alert"
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-300 rounded-md text-sm text-red-700"
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span className="break-words">{errorMsg}</span>
                </div>
              )}

              <button
                id="form-submit-btn"
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
                className="w-full h-11 bg-yellow-400 text-black hover:bg-black hover:text-yellow-400 border border-transparent hover:border-black font-semibold text-sm rounded-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-75 disabled:cursor-not-allowed disabled:hover:bg-yellow-400 disabled:hover:text-black"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Registration...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Registration</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </Reveal>

        </form>
      </div>
    </section>
  );
}
