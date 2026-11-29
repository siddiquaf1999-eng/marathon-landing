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
  ChevronDown,
  MessageSquare,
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
  return parts.join(': ');
}

function findAgeCategoryForAge(age) {
  if (!Number.isInteger(age)) return '';
  const match = EVENT_DATA.ageCategories.find((g) => age >= g.min && age <= g.max);
  return match ? match.value : '';
}

function computePayableAmount(categoryName, tshirtIncluded) {
  const selected = EVENT_DATA.categories.find((c) => c.name === categoryName);
  if (!selected) return null;
  if (selected.id === 'fun-run' && tshirtIncluded) {
    return selected.baseAmount + selected.tshirtAddon;
  }
  return selected.baseAmount;
}

function validateForm(formData, screenshot) {
  const errors = {};
  const fullName = formData.fullName.trim();
  const email = formData.email.trim();
  const phone = formData.phone.trim();
  const digitsOnly = phone.replace(/\D/g, '');
  const ageRaw = formData.age.toString().trim();
  const age = Number(ageRaw);
  const ageBracket = EVENT_DATA.ageCategories.find((g) => g.value === formData.ageCategory);
  const minAge = ageBracket ? ageBracket.min : 14;
  const maxAge = ageBracket ? ageBracket.max : 65;
  const selectedCat = EVENT_DATA.categories.find((c) => c.name === formData.category);
  const amount = computePayableAmount(formData.category, formData.tshirtIncluded);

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

  if (!selectedCat || amount === null) {
    errors.category = 'Please select a run category (Fun Run 3 KM or Challenge Run 5 KM).';
  }

  if (!ageBracket) {
    errors.ageCategory = 'Please select an age category.';
  }

  if (!ageRaw) {
    errors.age = 'Age is required.';
  } else if (!Number.isInteger(age) || age < minAge || age > maxAge) {
    errors.age = ageBracket
      ? `Age must be a whole number between ${minAge} and ${maxAge} for the ${ageBracket.label} Years category.`
      : 'Age must be a whole number between 14 and 65.';
  }

  if (!screenshot) {
    errors.screenshot = 'Payment screenshot is required. Please upload your payment proof.';
  } else if (!ALLOWED_IMAGE_TYPES[screenshot.type]) {
    errors.screenshot = `Unsupported file type "${screenshot.type || 'unknown'}". Upload PNG, JPG, or WEBP only.`;
  } else if (screenshot.size > MAX_FILE_BYTES) {
    const mb = (screenshot.size / (1024 * 1024)).toFixed(2);
    errors.screenshot = `File size is ${mb} MB. Maximum allowed is 5 MB.`;
  }

  if (!formData.termsAccepted) {
    errors.termsAccepted = 'Please read and accept the Terms & Conditions to continue.';
  }

  const order = [
    'fullName',
    'email',
    'phone',
    'category',
    'ageCategory',
    'age',
    'screenshot',
    'termsAccepted',
  ];
  const firstInvalidKey = order.find((key) => Boolean(errors[key])) || null;

  return {
    errors,
    firstInvalidKey,
    normalized: {
      fullName,
      email,
      phone,
      age,
      ageCategory: formData.ageCategory,
      category: formData.category,
      tshirtIncluded:
        selectedCat?.id === 'challenge-run'
          ? true
          : selectedCat?.id === 'fun-run'
            ? Boolean(formData.tshirtIncluded)
            : false,
      amount,
      termsAccepted: Boolean(formData.termsAccepted),
    },
  };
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

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  age: '',
  ageCategory: '',
  category: '',
  tshirtIncluded: false,
  termsAccepted: false,
};

const TEXT_INPUT_FIELDS = [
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
    hint: 'All race updates and bib details will be sent here.',
  },
];

export default function RegistrationForm() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [copied, setCopied] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedSummary, setSubmittedSummary] = useState(null);

  const upiId = 'n.fatima2645-1@okhdfcbank';
  const selectedCategory = EVENT_DATA.categories.find((c) => c.name === formData.category) || null;
  const selectedAgeBracket =
    EVENT_DATA.ageCategories.find((g) => g.value === formData.ageCategory) || null;
  const ageMin = selectedAgeBracket ? selectedAgeBracket.min : 14;
  const ageMax = selectedAgeBracket ? selectedAgeBracket.max : 65;
  const payableAmount = computePayableAmount(formData.category, formData.tshirtIncluded);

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
    if (name === 'ageCategory') {
      setFormData((prev) => ({ ...prev, ageCategory: value }));
      clearFieldError('ageCategory');
      clearFieldError('age');
      return;
    }

    if (name === 'age') {
      const trimmed = value.trim();
      const parsed = Number(trimmed);
      const matchedBracket =
        trimmed && Number.isInteger(parsed) ? findAgeCategoryForAge(parsed) : '';
      setFormData((prev) => ({
        ...prev,
        age: value,
        ageCategory: prev.ageCategory || matchedBracket,
      }));
      clearFieldError('age');
      if (!formData.ageCategory && matchedBracket) {
        clearFieldError('ageCategory');
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    clearFieldError(name);
  };

  const handleCategorySelect = (categoryName) => {
    const picked = EVENT_DATA.categories.find((c) => c.name === categoryName);
    setFormData((prev) => ({
      ...prev,
      category: categoryName,
      tshirtIncluded: picked?.id === 'fun-run' ? prev.tshirtIncluded : false,
    }));
    clearFieldError('category');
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
    const elementMap = {
      screenshot: 'screenshot-upload-label',
      category: 'cat-fun-run',
      termsAccepted: 'form-terms',
    };
    const elementId = elementMap[key] || `form-${key}`;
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
        `Supabase client is not initialized. Missing environment variable(s): ${missing.join(', ')}. Restart the dev server after updating .env.local.`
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
          p_age_category: normalized.ageCategory,
          p_category: normalized.category,
          p_tshirt_included: normalized.tshirtIncluded,
          p_amount: normalized.amount,
          p_terms_accepted: normalized.termsAccepted,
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
        ageCategory: normalized.ageCategory,
        categoryLabel:
          normalized.category === 'Challenge Run (5 KM)'
            ? `${normalized.category} (T-Shirt Included)`
            : normalized.tshirtIncluded
              ? `${normalized.category} + T-Shirt`
              : normalized.category,
        amount: normalized.amount,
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
              Your details and payment proof have been recorded safely. Confirmation updates will be shared on WhatsApp and Email.
            </p>
          </div>

          {/* Summary Receipt Card */}
          <div className="border-2 border-zinc-300 rounded-md bg-white overflow-hidden text-left shadow-xs">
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

            <div className="divide-y divide-zinc-100 text-sm">
              {[
                ['Participant Name', submittedSummary.fullName],
                ['WhatsApp Number', submittedSummary.phone],
                ['Email Address', submittedSummary.email],
                ['Age Group', `${submittedSummary.age} Years (${submittedSummary.ageCategory})`],
                ['Run Category', submittedSummary.categoryLabel],
                ['Amount Paid', `₹${submittedSummary.amount}`],
                ['Terms Acknowledged', 'Accepted'],
                ['Event Date', EVENT_DATA.date],
                ['Reporting Time', EVENT_DATA.time],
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

          <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
            <MessageSquare className="w-3.5 h-3.5 text-zinc-700" />
            <span>
              Queries? WhatsApp us at{' '}
              <a
                href={`https://wa.me/${EVENT_DATA.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-zinc-900 underline decoration-yellow-400 decoration-2 underline-offset-2"
              >
                {EVENT_DATA.contact.phone}
              </a>
            </span>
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
              setFormData(INITIAL_FORM);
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

          {/* ── Card: Runner Info & Categories ── */}
          <Reveal delay={100}>
            <div className="bg-white border-2 border-zinc-300 rounded-md overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-100">
                <p className="text-[11px] font-bold text-yellow-600 uppercase tracking-widest mb-0.5">Step 1 of 2</p>
                <h3 className="text-base font-semibold text-zinc-900">Runner Information &amp; Category</h3>
              </div>
              <div className="px-6 py-6 space-y-5">
                {TEXT_INPUT_FIELDS.map((field) => {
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

                {/* Run Category Selection */}
                <div className="space-y-2 pt-1">
                  <span className="block text-sm font-medium text-zinc-700">
                    Run Category <span className="text-red-500">*</span>
                  </span>
                  <div
                    role="radiogroup"
                    aria-label="Run Category"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    {EVENT_DATA.categories.map((cat) => {
                      const isSelected = formData.category === cat.name;
                      const err = fieldErrors.category;
                      return (
                        <button
                          key={cat.id}
                          id={`cat-${cat.id}`}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => handleCategorySelect(cat.name)}
                          className={`p-4 rounded-md border-2 text-left flex items-start gap-3 transition-colors duration-150 cursor-pointer shadow-xs ${
                            isSelected
                              ? 'border-black bg-yellow-400/15'
                              : err
                                ? 'border-red-500 bg-red-50/30 hover:border-red-600'
                                : 'border-zinc-300 bg-white hover:border-black hover:bg-zinc-50'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
                              isSelected
                                ? 'bg-black border-black text-yellow-400'
                                : err
                                  ? 'border-red-400 bg-white'
                                  : 'border-zinc-400 bg-white'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-zinc-900 uppercase">
                                {cat.name}
                              </span>
                              <span className="text-base font-black text-black">
                                &#8377;{cat.baseAmount}
                              </span>
                            </div>
                            <span className="block text-xs text-zinc-600 mt-1.5 leading-relaxed">
                              {cat.summary}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  <FieldError id="error-category" message={fieldErrors.category} />

                  {/* Optional T-Shirt Add-on for Fun Run */}
                  {selectedCategory?.id === 'fun-run' && (
                    <label
                      htmlFor="form-tshirt"
                      className="mt-2 flex items-center justify-between gap-3 p-3.5 border border-zinc-200 bg-zinc-50 rounded-md cursor-pointer hover:border-zinc-400 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          id="form-tshirt"
                          type="checkbox"
                          checked={formData.tshirtIncluded}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, tshirtIncluded: e.target.checked }))
                          }
                          className="w-4 h-4 accent-black rounded cursor-pointer"
                        />
                        <span className="text-sm font-medium text-zinc-800">
                          Add Official Marathon T-Shirt
                        </span>
                      </div>
                      <span className="text-sm font-bold text-zinc-900">
                        +&#8377;{selectedCategory.tshirtAddon}
                      </span>
                    </label>
                  )}
                </div>

                {/* Age Category & Age Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label htmlFor="form-ageCategory" className="block text-sm font-medium text-zinc-700">
                      Age Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="form-ageCategory"
                      name="ageCategory"
                      required
                      value={formData.ageCategory}
                      onChange={handleInputChange}
                      aria-invalid={Boolean(fieldErrors.ageCategory)}
                      aria-describedby={fieldErrors.ageCategory ? 'error-ageCategory' : undefined}
                      className={`w-full h-12 px-4 border rounded-md text-sm focus:outline-none focus:ring-2 transition-colors duration-200 ${
                        formData.ageCategory ? 'text-zinc-900' : 'text-zinc-400'
                      } ${
                        fieldErrors.ageCategory
                          ? 'border-red-500 bg-red-50/40 focus:ring-red-400 focus:border-red-500'
                          : 'border-zinc-300 bg-white focus:ring-yellow-400 focus:border-transparent'
                      }`}
                    >
                      <option value="">Select age group</option>
                      {EVENT_DATA.ageCategories.map((group) => (
                        <option key={group.value} value={group.value} className="text-zinc-900">
                          {group.label} Years
                        </option>
                      ))}
                    </select>
                    <FieldError id="error-ageCategory" message={fieldErrors.ageCategory} />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="form-age" className="block text-sm font-medium text-zinc-700">
                      Age ({ageMin}-{ageMax}) <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="form-age"
                      name="age"
                      type="number"
                      required
                      min={ageMin}
                      max={ageMax}
                      placeholder={selectedAgeBracket ? `Enter ${ageMin}-${ageMax}` : 'e.g. 28'}
                      value={formData.age}
                      onChange={handleInputChange}
                      aria-invalid={Boolean(fieldErrors.age)}
                      aria-describedby={fieldErrors.age ? 'error-age' : undefined}
                      className={`w-full h-12 px-4 border rounded-md text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 transition-colors duration-200 ${
                        fieldErrors.age
                          ? 'border-red-500 bg-red-50/40 focus:ring-red-400 focus:border-red-500'
                          : 'border-zinc-300 bg-white focus:ring-yellow-400 focus:border-transparent'
                      }`}
                    />
                    <FieldError id="error-age" message={fieldErrors.age} />
                  </div>
                </div>

              </div>
            </div>
          </Reveal>

          {/* ── Card: Payment ── */}
          <Reveal delay={100}>
            <div className="bg-white border-2 border-zinc-300 rounded-md overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-100">
                <p className="text-[11px] font-bold text-yellow-600 uppercase tracking-widest mb-0.5">Step 2 of 2</p>
                <h3 className="text-base font-semibold text-zinc-900">Payment &amp; Proof</h3>
              </div>
              <div className="px-6 py-6 space-y-6">

                {/* Payable Amount Summary */}
                <div className="bg-zinc-950 text-white rounded-md px-5 py-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      Amount Payable
                    </span>
                    <span className="block text-sm font-medium text-zinc-200 mt-0.5">
                      {selectedCategory?.id === 'fun-run'
                        ? formData.tshirtIncluded
                          ? `${selectedCategory.name} (₹${selectedCategory.baseAmount}) + T-Shirt (₹${selectedCategory.tshirtAddon})`
                          : `${selectedCategory.name} (Without T-Shirt)`
                        : selectedCategory
                          ? `${selectedCategory.name} (T-Shirt Included)`
                          : 'Select a category in Step 1'}
                    </span>
                  </div>
                  <span id="payable-amount-display" className="text-2xl font-black text-yellow-400 flex-shrink-0">
                    {payableAmount !== null ? `₹${payableAmount}` : '-'}
                  </span>
                </div>

                {/* Payment Guidance + Support WhatsApp */}
                <div className="flex gap-3 p-3 border border-zinc-200 bg-zinc-50 rounded-md text-sm text-zinc-600">
                  <Info className="w-4 h-4 mt-0.5 flex-shrink-0 text-zinc-400" />
                  <span>
                    Scan the QR or copy the UPI ID below to pay the exact amount above, then upload your payment screenshot. For queries, WhatsApp{' '}
                    <a
                      href={`https://wa.me/${EVENT_DATA.contact.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-zinc-900 underline decoration-yellow-400 decoration-2 underline-offset-2"
                    >
                      {EVENT_DATA.contact.phone}
                    </a>
                    .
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

                  <FieldError id="error-screenshot" message={fieldErrors.screenshot} />
                </div>
              </div>
            </div>
          </Reveal>

          {/* ── Terms & Conditions Acknowledgment + Submit ── */}
          <Reveal delay={150} className="">
            <div className="space-y-4 pb-4">
              <div
                id="terms-card"
                className={`border-2 rounded-md p-4 bg-white transition-colors duration-200 ${
                  fieldErrors.termsAccepted ? 'border-red-500 bg-red-50/40' : 'border-zinc-300'
                }`}
              >
                <label htmlFor="form-terms" className="flex items-start gap-3 cursor-pointer">
                  <input
                    id="form-terms"
                    type="checkbox"
                    required
                    checked={formData.termsAccepted}
                    onChange={(e) => {
                      setFormData((prev) => ({ ...prev, termsAccepted: e.target.checked }));
                      clearFieldError('termsAccepted');
                    }}
                    aria-invalid={Boolean(fieldErrors.termsAccepted)}
                    aria-describedby={fieldErrors.termsAccepted ? 'error-termsAccepted' : undefined}
                    className="mt-0.5 w-4 h-4 accent-black rounded cursor-pointer flex-shrink-0"
                  />
                  <span className="text-sm text-zinc-700 leading-relaxed">
                    By registering for the event, I confirm that I have read, understood and agreed to the{' '}
                    <strong className="text-zinc-900">Terms &amp; Conditions</strong>.{' '}
                    <span className="text-red-500">*</span>
                  </span>
                </label>

                <div className="mt-2.5 pl-7">
                  <button
                    id="toggle-terms-btn"
                    type="button"
                    onClick={() => setShowTerms((prev) => !prev)}
                    aria-expanded={showTerms}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-600 hover:text-black underline underline-offset-2 cursor-pointer"
                  >
                    <span>{showTerms ? 'Hide Terms & Conditions' : 'Read Terms & Conditions'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        showTerms ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showTerms && (
                    <div
                      id="terms-summary-list"
                      className="mt-3 p-4 bg-zinc-50 border border-zinc-200 rounded-md max-h-72 overflow-y-auto space-y-2.5 text-xs text-zinc-600 leading-relaxed"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-900">
                        Terms &amp; Conditions
                      </p>
                      <ol className="space-y-2">
                        {EVENT_DATA.terms.map((item, idx) => (
                          <li key={item.title}>
                            <strong className="text-zinc-900">
                              {idx + 1}. {item.title}:
                            </strong>{' '}
                            {item.body}
                          </li>
                        ))}
                      </ol>
                      <p className="pt-2 border-t border-zinc-200 font-medium text-zinc-800">
                        {EVENT_DATA.termsConfirmationText}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pl-7">
                  <FieldError id="error-termsAccepted" message={fieldErrors.termsAccepted} />
                </div>
              </div>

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
