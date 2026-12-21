import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Upload,
  CheckCircle2,
  ShieldCheck,
  FileText,
  Truck,
  ArrowRight,
  X,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { EquipmentCategory } from '../types';
import { assetUrl } from '../utils/assets';

export const SellEquipmentPage: React.FC = () => {
  const { currentUser, submitAcquisition } = useStore();

  const [companyName, setCompanyName] = useState(
    currentUser?.role === 'supplier' ? currentUser.organization : ''
  );
  const [contactPerson, setContactPerson] = useState(
    currentUser?.role === 'supplier' ? currentUser.name : ''
  );
  const [email, setEmail] = useState(
    currentUser?.role === 'supplier' ? currentUser.email : ''
  );
  const [phone, setPhone] = useState(
    currentUser?.role === 'supplier' ? currentUser.phone : ''
  );
  const [companyAddress, setCompanyAddress] = useState(
    currentUser?.role === 'supplier' ? currentUser.address : ''
  );
  const [city, setCity] = useState(currentUser?.city ?? 'Ahmedabad');
  const [stateName, setStateName] = useState('Gujarat');
  const [equipmentCategory, setEquipmentCategory] = useState<EquipmentCategory>(
    'Laboratory & Scientific Equipment'
  );
  const [equipmentName, setEquipmentName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [yearOfPurchase, setYearOfPurchase] = useState(2023);
  const [currentCondition, setCurrentCondition] = useState('Working — Lightly Used');
  const [originalPurchasePrice, setOriginalPurchasePrice] = useState('');
  const [expectedSellingPrice, setExpectedSellingPrice] = useState('');
  const [description, setDescription] = useState('');
  const [specs, setSpecs] = useState('');
  const [pickupLocation, setPickupLocation] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [documents, setDocuments] = useState<{ id: string; name: string; type: string; sizeLabel: string; dataUrl?: string }[]>([]);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.slice(0, 4).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    files.slice(0, 4).forEach((file) => {
      const kb = Math.max(1, Math.round(file.size / 1024));
      setDocuments((prev) => [
        ...prev,
        {
          id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: file.name,
          type: file.type || 'application/pdf',
          sizeLabel: `${kb} KB`,
        },
      ]);
    });
  };

  const fillSample = () => {
    setCompanyName('Bharuch Instrumentation Works Pvt Ltd');
    setContactPerson('Ramesh Nair');
    setEmail('assets@bharuchinstr.demo');
    setPhone('+91 98254 11890');
    setCompanyAddress('Plot 214, Ankleshwar GIDC Estate');
    setCity('Bharuch');
    setStateName('Gujarat');
    setEquipmentCategory('Laboratory & Scientific Equipment');
    setEquipmentName('Benchtop Function Generator 40 MHz (Demo Batch)');
    setManufacturer('TekWave Instruments (Demo)');
    setModel('TW-FG4020');
    setQuantity(2);
    setYearOfPurchase(2023);
    setCurrentCondition('Working — Replaced by automated test rack');
    setOriginalPurchasePrice('56000');
    setExpectedSellingPrice('24000');
    setDescription('Two clean 40 MHz function generators retired from R&D line with original BNC cables.');
    setSpecs('40 MHz sine/square/ramp, dual channel, USB interface');
    setPickupLocation('Ankleshwar GIDC Gate 3, Bharuch, Gujarat');
    setPhotos([assetUrl('images/waveform-gen.jpg')]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!companyName.trim() || !equipmentName.trim() || !expectedSellingPrice) {
      setError('Please complete all required company, equipment, and expected price fields.');
      return;
    }
    const id = submitAcquisition({
      companyName,
      contactPerson,
      email,
      phone,
      companyAddress,
      city,
      state: stateName,
      equipmentCategory,
      equipmentName,
      manufacturer,
      model,
      quantity: Math.max(1, Number(quantity)),
      yearOfPurchase: Number(yearOfPurchase),
      currentCondition,
      originalPurchasePrice: originalPurchasePrice ? Number(originalPurchasePrice) : undefined,
      expectedSellingPrice: Number(expectedSellingPrice),
      description,
      specs,
      pickupLocation: pickupLocation || `${companyAddress}, ${city}, ${stateName}`,
      photos,
      documents,
    });
    setSubmittedId(id);
  };

  if (submittedId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="card overflow-hidden">
          <div className="bg-navy-900 p-6 text-white flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 text-teal-400" />
            <div>
              <h1 className="text-xl font-bold">Equipment Submitted for Evaluation!</h1>
              <p className="font-mono text-xs text-slate-300">Unique Acquisition ID: {submittedId}</p>
            </div>
          </div>
          <div className="space-y-4 p-6 text-sm text-slate-600">
            <p>
              Thank you, <strong className="text-navy-900">{contactPerson}</strong>. CircularTech’s acquisition team will review your submission for{' '}
              <strong className="text-navy-900">{equipmentName}</strong>, schedule inspection, and issue a direct purchase offer.
            </p>
            <div className="rounded-md border border-tealaccent-200 bg-tealaccent-50 p-3.5 text-xs text-tealaccent-900">
              <strong>Remember:</strong> Equipment is NOT listed directly to customers. CircularTech inspects, purchases, and takes full ownership before listing.
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/supplier" className="btn-teal text-xs">
                Track in Supplier Portal <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/admin?tab=acquisitions" className="btn-secondary text-xs">
                View in Admin Dashboard (Demo)
              </Link>
              <button onClick={() => setSubmittedId(null)} className="btn-navy text-xs">
                Submit Another Lot
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* Banner */}
      <div className="mb-8 overflow-hidden rounded-xl bg-navy-950 text-white">
        <div className="grid grid-cols-1 gap-6 p-7 md:grid-cols-12 md:items-center md:p-10">
          <div className="md:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-tealaccent-500/40 bg-tealaccent-600/20 px-3 py-1 text-[11px] font-semibold text-teal-200">
              <Building2 className="h-3.5 w-3.5" /> Company Equipment Acquisition Portal
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Sell Your Unused Equipment to Us
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              Turn unused industrial and electronic equipment into value. We acquire surplus equipment from companies, inspect it and give it a second life in research and education.
            </p>
          </div>
          <div className="md:col-span-4 space-y-2.5 rounded-lg border border-white/10 bg-white/5 p-4 text-xs">
            <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-teal-400" /> Direct buyout by CircularTech</div>
            <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-blue-400" /> Inspection &amp; valuation in 48 hrs</div>
            <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-teal-400" /> Pickup across all Gujarat GIDC hubs</div>
            <button onClick={fillSample} type="button" className="mt-2 w-full rounded bg-white/10 py-1.5 text-[11px] font-semibold text-white hover:bg-white/20">
              Auto-Fill Demo Submission
            </button>
          </div>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="card space-y-7 p-6 md:p-8">
        <div>
          <h2 className="border-b border-slate-100 pb-2 text-sm font-bold uppercase tracking-wider text-navy-900">
            1. Company &amp; Contact Information
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label">Company Name *</label>
              <input className="input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required placeholder="e.g. Naroda Electronics Pvt Ltd" />
            </div>
            <div>
              <label className="label">Contact Person *</label>
              <input className="input" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} required />
            </div>
            <div>
              <label className="label">Business Email *</label>
              <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="label">Phone Number *</label>
              <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+91 98XXX XXXXX" />
            </div>
            <div className="lg:col-span-2">
              <label className="label">Company Address *</label>
              <input className="input" value={companyAddress} onChange={(e) => setCompanyAddress(e.target.value)} required />
            </div>
            <div>
              <label className="label">City *</label>
              <input className="input" value={city} onChange={(e) => setCity(e.target.value)} required />
            </div>
            <div>
              <label className="label">State *</label>
              <input className="input" value={stateName} onChange={(e) => setStateName(e.target.value)} required />
            </div>
            <div>
              <label className="label">Pickup Location *</label>
              <input className="input" value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} placeholder="Dock / Gate / GIDC address" required />
            </div>
          </div>
        </div>

        <div>
          <h2 className="border-b border-slate-100 pb-2 text-sm font-bold uppercase tracking-wider text-navy-900">
            2. Equipment Details &amp; Valuation
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="label">Equipment Category *</label>
              <select
                className="input"
                value={equipmentCategory}
                onChange={(e) => setEquipmentCategory(e.target.value as EquipmentCategory)}
              >
                <option value="Semiconductor Components">Semiconductor Components</option>
                <option value="Laboratory & Scientific Equipment">Laboratory &amp; Scientific Equipment</option>
                <option value="Reusable E-waste & Electronics">Reusable E-waste &amp; Electronics</option>
              </select>
            </div>
            <div className="lg:col-span-2">
              <label className="label">Equipment Name *</label>
              <input className="input" value={equipmentName} onChange={(e) => setEquipmentName(e.target.value)} required placeholder="e.g. 100 MHz Digital Oscilloscope" />
            </div>
            <div>
              <label className="label">Manufacturer *</label>
              <input className="input" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} required />
            </div>
            <div>
              <label className="label">Model Number *</label>
              <input className="input" value={model} onChange={(e) => setModel(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Quantity *</label>
                <input type="number" min={1} className="input" value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required />
              </div>
              <div>
                <label className="label">Year Purchased *</label>
                <input type="number" min={2005} max={2026} className="input" value={yearOfPurchase} onChange={(e) => setYearOfPurchase(Number(e.target.value))} required />
              </div>
            </div>
            <div>
              <label className="label">Current Condition *</label>
              <select className="input" value={currentCondition} onChange={(e) => setCurrentCondition(e.target.value)}>
                <option>Working — Like New</option>
                <option>Working — Lightly Used</option>
                <option>Working — Minor Cosmetic Wear</option>
                <option>Faulty / Needs Repair</option>
                <option>Non-Functional / Parts or Recycling</option>
              </select>
            </div>
            <div>
              <label className="label">Original Purchase Price (₹, Optional)</label>
              <input type="number" min={0} className="input" value={originalPurchasePrice} onChange={(e) => setOriginalPurchasePrice(e.target.value)} placeholder="e.g. 95000" />
            </div>
            <div>
              <label className="label">Expected Selling Price (₹) *</label>
              <input type="number" min={1} className="input" value={expectedSellingPrice} onChange={(e) => setExpectedSellingPrice(e.target.value)} required placeholder="Total lot expectation" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label">Equipment Description *</label>
              <textarea rows={3} className="input" value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="Usage history, reason for surplus, accessories included..." />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="label">Technical Specifications</label>
              <textarea rows={2} className="input" value={specs} onChange={(e) => setSpecs(e.target.value)} placeholder="Bandwidth, voltage ratings, chip count, interfaces..." />
            </div>
          </div>
        </div>

        <div>
          <h2 className="border-b border-slate-100 pb-2 text-sm font-bold uppercase tracking-wider text-navy-900">
            3. Photographs &amp; Supporting Documents
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-electric-400">
              <Upload className="h-6 w-6 text-slate-400" />
              <span className="mt-2 text-xs font-semibold text-navy-900">Upload Multiple Photographs</span>
              <span className="mt-0.5 text-[11px] text-slate-500">JPG / PNG preview stored locally in demo</span>
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center transition hover:border-tealaccent-500">
              <FileText className="h-6 w-6 text-slate-400" />
              <span className="mt-2 text-xs font-semibold text-navy-900">Upload Supporting Documents</span>
              <span className="mt-0.5 text-[11px] text-slate-500">Invoices, calibration logs, asset sheets (PDF/DOC)</span>
              <input type="file" multiple onChange={handleDocUpload} className="hidden" />
            </label>
          </div>
          {photos.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {photos.map((src, i) => (
                <div key={i} className="relative h-20 w-24 overflow-hidden rounded border border-slate-200">
                  <img src={src} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                    className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {documents.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {documents.map((doc) => (
                <span key={doc.id} className="badge border border-slate-200 bg-slate-100 text-slate-700">
                  <FileText className="h-3 w-3" /> {doc.name} ({doc.sizeLabel})
                </span>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
          <p className="text-xs text-slate-500">
            By submitting, you request an evaluation offer from CircularTech (Demo workflow).
          </p>
          <button type="submit" className="btn-navy px-7 py-3 text-sm">
            Submit Equipment for Evaluation
          </button>
        </div>
      </form>
    </div>
  );
};
