import React, { useState } from 'react';
import {
  FileCheck2,
  Plus,
  Calendar,
  IndianRupee,
  Warehouse,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import {
  Acquisition,
  CertificationStatus,
  ConditionGrade,
  InspectionRecord,
  TestResult,
} from '../../types';
import {
  certBadgeClass,
  formatDateIN,
  formatINR,
  gradeBadgeClass,
  todayISO,
} from '../../utils/format';
import { assetUrl } from '../../utils/assets';
import { InspectionReportModal } from '../../components/InspectionReportModal';

export const AdminAcquisitions: React.FC<{ onGoToInspections: (acqId: string) => void }> = ({
  onGoToInspections,
}) => {
  const { state, updateAcquisition, completeAcquisitionToInventory } = useStore();
  const [selected, setSelected] = useState<Acquisition | null>(null);
  const [schedDate, setSchedDate] = useState(todayISO());
  const [estResale, setEstResale] = useState('');
  const [offerAmt, setOfferAmt] = useState('');
  const [acqPrice, setAcqPrice] = useState('');
  const [transCost, setTransCost] = useState('1200');
  const [receiptNo, setReceiptNo] = useState(`WRN-GJ-2026-${Math.floor(600 + Math.random() * 399)}`);
  const [whLoc, setWhLoc] = useState('Sanand Hub Bay Q-1');

  const openDetail = (a: Acquisition) => {
    setSelected(a);
    setSchedDate(a.scheduledInspectionDate ?? todayISO());
    setEstResale(String(a.estimatedResaleValue ?? Math.round(a.expectedSellingPrice * 1.45)));
    setOfferAmt(String(a.offerAmount ?? Math.round(a.expectedSellingPrice * 0.9)));
    setAcqPrice(String(a.acquiredPrice ?? a.offerAmount ?? a.expectedSellingPrice));
    setTransCost(String(a.transportCost ?? 1200));
    setReceiptNo(a.warehouseReceiptNo ?? `WRN-GJ-2026-${Math.floor(600 + Math.random() * 399)}`);
  };

  const liveSelected = selected ? state.acquisitions.find((a) => a.id === selected.id) ?? selected : null;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Supplier Acquisitions</h2>
        <p className="text-xs text-slate-500">
          Review submissions, schedule inspections, send offers &amp; acquire ownership before listing in marketplace.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Company &amp; City</th>
                <th className="px-4 py-3">Equipment</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Expected</th>
                <th className="px-4 py-3">Offer / Acquired</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.acquisitions.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono font-semibold text-navy-900">{a.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{a.companyName}</p>
                    <p className="text-[11px] text-slate-500">{a.city}, {a.state}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{a.equipmentName}</p>
                    <p className="text-[11px] text-slate-500">{a.manufacturer} • {a.model}</p>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{a.quantity}</td>
                  <td className="px-4 py-3 tabular-nums">{formatINR(a.expectedSellingPrice)}</td>
                  <td className="px-4 py-3 font-bold tabular-nums text-navy-900">
                    {a.acquiredPrice ? formatINR(a.acquiredPrice) : a.offerAmount ? formatINR(a.offerAmount) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <span className="badge border border-slate-200 bg-slate-100 text-slate-700">
                      {a.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openDetail(a)} className="btn-secondary py-1 px-2.5 text-xs">
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Acquisition Workflow Modal */}
      {liveSelected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
              <div>
                <h3 className="text-base font-bold">{liveSelected.equipmentName}</h3>
                <p className="font-mono text-xs text-slate-300">
                  {liveSelected.id} • {liveSelected.companyName} ({liveSelected.city})
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="rounded p-1 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-6 text-xs">
              <div className="grid grid-cols-1 gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="font-semibold text-slate-500 uppercase">Contact Details</p>
                  <p className="mt-1 font-bold text-navy-900">{liveSelected.contactPerson}</p>
                  <p>{liveSelected.email} • {liveSelected.phone}</p>
                  <p className="mt-1 text-slate-500">Pickup: {liveSelected.pickupLocation}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-500 uppercase">Equipment Valuation</p>
                  <p className="mt-1">Qty: <strong>{liveSelected.quantity}</strong> • Year: <strong>{liveSelected.yearOfPurchase}</strong></p>
                  <p>Expected: <strong>{formatINR(liveSelected.expectedSellingPrice)}</strong></p>
                  <p>Condition: <strong>{liveSelected.currentCondition}</strong></p>
                  <p className="mt-1 font-bold text-electric-700">Status: {liveSelected.status}</p>
                </div>
              </div>

              {liveSelected.photos.length > 0 && (
                <div className="flex gap-2">
                  {liveSelected.photos.map((src, i) => (
                    <img key={i} src={src} alt="Submission" className="h-20 w-28 rounded border object-cover" />
                  ))}
                </div>
              )}

              {/* Step Controls */}
              {liveSelected.status !== 'Acquisition Completed' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {/* Schedule Inspection */}
                  <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
                    <h4 className="flex items-center gap-1.5 font-bold text-navy-900">
                      <Calendar className="h-4 w-4 text-electric-500" /> Schedule / Perform Inspection
                    </h4>
                    <input type="date" className="input" value={schedDate} onChange={(e) => setSchedDate(e.target.value)} />
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          updateAcquisition(
                            liveSelected.id,
                            { status: 'Inspection Scheduled', scheduledInspectionDate: schedDate },
                            { status: 'Inspection Scheduled', note: `Scheduled for ${schedDate}.` }
                          )
                        }
                        className="btn-primary py-1.5 px-3 text-xs"
                      >
                        Schedule
                      </button>
                      <button
                        onClick={() => {
                          setSelected(null);
                          onGoToInspections(liveSelected.id);
                        }}
                        className="btn-secondary py-1.5 px-3 text-xs"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" /> Open Inspection Form
                      </button>
                    </div>
                  </div>

                  {/* Send Offer */}
                  <div className="rounded-lg border border-slate-200 p-4 space-y-2.5">
                    <h4 className="flex items-center gap-1.5 font-bold text-navy-900">
                      <IndianRupee className="h-4 w-4 text-tealaccent-600" /> Valuation &amp; Purchase Offer
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-slate-500">Est. Resale ₹</label>
                        <input type="number" className="input" value={estResale} onChange={(e) => setEstResale(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-slate-500">Offer Amount ₹</label>
                        <input type="number" className="input" value={offerAmt} onChange={(e) => setOfferAmt(e.target.value)} />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() =>
                          updateAcquisition(
                            liveSelected.id,
                            {
                              status: 'Purchase Offer Sent',
                              estimatedResaleValue: Number(estResale),
                              offerAmount: Number(offerAmt),
                            },
                            { status: 'Purchase Offer Sent', note: `Offer ₹${Number(offerAmt).toLocaleString('en-IN')} sent to supplier.` }
                          )
                        }
                        className="btn-teal py-1.5 px-3 text-xs"
                      >
                        Send Offer
                      </button>
                      {liveSelected.status === 'Purchase Offer Sent' && (
                        <button
                          onClick={() =>
                            updateAcquisition(
                              liveSelected.id,
                              { status: 'Offer Accepted' },
                              { status: 'Offer Accepted', note: 'Admin recorded supplier acceptance.' }
                            )
                          }
                          className="btn-secondary py-1.5 px-3 text-xs"
                        >
                          Record Acceptance
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Acquire Ownership & Warehouse Receipt */}
                  <div className="rounded-lg border border-navy-200 bg-navy-50/40 p-4 space-y-2.5 md:col-span-2">
                    <h4 className="flex items-center gap-1.5 font-bold text-navy-900">
                      <Warehouse className="h-4 w-4 text-navy-800" /> Complete Acquisition &amp; Receive into Warehouse
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      Transfers ownership to CircularTech and records cost. Note: Equipment will remain <strong>unpublished quarantine</strong> unless an inspection certificate already marks it Tested &amp; Certified!
                    </p>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-slate-500">Acquired Price ₹</label>
                        <input type="number" className="input" value={acqPrice} onChange={(e) => setAcqPrice(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-slate-500">Transport Cost ₹</label>
                        <input type="number" className="input" value={transCost} onChange={(e) => setTransCost(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-slate-500">Warehouse Receipt</label>
                        <input className="input font-mono" value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-[10px] font-semibold uppercase text-slate-500">Bay Location</label>
                        <input className="input" value={whLoc} onChange={(e) => setWhLoc(e.target.value)} />
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        const res = completeAcquisitionToInventory({
                          acquisitionId: liveSelected.id,
                          acquiredPrice: Number(acqPrice),
                          transportCost: Number(transCost),
                          pickupDate: todayISO(),
                          warehouseReceiptNo: receiptNo,
                          warehouseLocation: whLoc,
                        });
                        if (res.ok) setSelected(null);
                      }}
                      className="btn-navy py-2 px-4 text-xs"
                    >
                      Mark Acquired &amp; Create Inventory Units
                    </button>
                  </div>
                </div>
              )}

              {/* Timeline */}
              <div>
                <h4 className="mb-2 font-bold uppercase tracking-wider text-slate-500">Audit Timeline</h4>
                <div className="space-y-2 border-l-2 border-slate-200 pl-3">
                  {liveSelected.timeline.map((t, i) => (
                    <div key={i}>
                      <p className="font-semibold text-navy-900">{t.status} — <span className="font-normal text-slate-500">{formatDateIN(t.date)} ({t.actor})</span></p>
                      <p className="text-slate-600">{t.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminInspections: React.FC<{ prefillAcqId?: string }> = ({ prefillAcqId }) => {
  const { state, saveInspection } = useStore();
  const [viewReport, setViewReport] = useState<InspectionRecord | null>(null);
  const [formOpen, setFormOpen] = useState(Boolean(prefillAcqId));

  const linkedAcq = prefillAcqId ? state.acquisitions.find((a) => a.id === prefillAcqId) : undefined;

  const [editId, setEditId] = useState<string | undefined>(undefined);
  const [acquisitionId, setAcquisitionId] = useState(prefillAcqId ?? '');
  const [equipmentId, setEquipmentId] = useState(linkedAcq?.linkedEquipmentId ?? '');
  const [equipmentName, setEquipmentName] = useState(linkedAcq?.equipmentName ?? '');
  const [manufacturer, setManufacturer] = useState(linkedAcq?.manufacturer ?? '');
  const [model, setModel] = useState(linkedAcq?.model ?? '');
  const [serialNumber, setSerialNumber] = useState('');
  const [visualInspection, setVisualInspection] = useState<TestResult>('Pass');
  const [physicalCondition, setPhysicalCondition] = useState('Clean enclosure, no corrosion or cracks.');
  const [powerOnTest, setPowerOnTest] = useState<TestResult>('Pass');
  const [functionalTesting, setFunctionalTesting] = useState<TestResult>('Pass');
  const [componentTesting, setComponentTesting] = useState<TestResult>('Pass');
  const [specVerification, setSpecVerification] = useState<TestResult>('Pass');
  const [accessoriesVerification, setAccessoriesVerification] = useState('Power cord and cables verified.');
  const [missingParts, setMissingParts] = useState('None');
  const [defectsIdentified, setDefectsIdentified] = useState('None');
  const [repairRequirements, setRepairRequirements] = useState('None required');
  const [inspectorName, setInspectorName] = useState('Kiran Solanki');
  const [inspectionDate, setInspectionDate] = useState(todayISO());
  const [inspectionNotes, setInspectionNotes] = useState('');
  const [conditionGrade, setConditionGrade] = useState<ConditionGrade>('A');
  const [certificationStatus, setCertificationStatus] = useState<CertificationStatus>('Tested and Certified');
  const [inspectionCost, setInspectionCost] = useState(950);
  const [estimatedRepairCost, setEstimatedRepairCost] = useState(0);

  const openEdit = (rec: InspectionRecord) => {
    setEditId(rec.id);
    setAcquisitionId(rec.acquisitionId ?? '');
    setEquipmentId(rec.equipmentId ?? '');
    setEquipmentName(rec.equipmentName);
    setManufacturer(rec.manufacturer);
    setModel(rec.model);
    setSerialNumber(rec.serialNumber);
    setVisualInspection(rec.visualInspection);
    setPhysicalCondition(rec.physicalCondition);
    setPowerOnTest(rec.powerOnTest);
    setFunctionalTesting(rec.functionalTesting);
    setComponentTesting(rec.componentTesting);
    setSpecVerification(rec.specVerification);
    setAccessoriesVerification(rec.accessoriesVerification);
    setMissingParts(rec.missingParts);
    setDefectsIdentified(rec.defectsIdentified);
    setRepairRequirements(rec.repairRequirements);
    setInspectorName(rec.inspectorName);
    setInspectionDate(rec.inspectionDate);
    setInspectionNotes(rec.inspectionNotes);
    setConditionGrade(rec.conditionGrade);
    setCertificationStatus(rec.certificationStatus);
    setInspectionCost(rec.inspectionCost);
    setEstimatedRepairCost(rec.estimatedRepairCost);
    setFormOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveInspection({
      id: editId,
      acquisitionId: acquisitionId || undefined,
      equipmentId: equipmentId || undefined,
      equipmentName,
      manufacturer,
      model,
      serialNumber: serialNumber || `SN-${Date.now().toString().slice(-5)}`,
      visualInspection,
      physicalCondition,
      powerOnTest,
      functionalTesting,
      componentTesting,
      specVerification,
      accessoriesVerification,
      missingParts,
      defectsIdentified,
      repairRequirements,
      inspectorName,
      inspectionDate,
      inspectionNotes,
      photos: [assetUrl('images/oscilloscope.jpg')],
      conditionGrade,
      certificationStatus,
      inspectionCost: Number(inspectionCost),
      estimatedRepairCost: Number(estimatedRepairCost),
    });
    setFormOpen(false);
    setEditId(undefined);
  };

  const testOptions: TestResult[] = ['Pass', 'Fail', 'Partial', 'Pending', 'N/A'];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Inspection &amp; Certification Lab</h2>
          <p className="text-xs text-slate-500">
            Grade every asset A–D and generate formal test reports. Acquiring equipment never auto-certifies it.
          </p>
        </div>
        <button onClick={() => { setEditId(undefined); setFormOpen(true); }} className="btn-primary text-xs">
          <Plus className="h-4 w-4" /> New Inspection Report
        </button>
      </div>

      {formOpen && (
        <form onSubmit={handleSave} className="card p-6 space-y-4 border-electric-200">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-bold text-navy-900">
              {editId ? `Update Inspection ${editId}` : 'Create Equipment Inspection Record'}
            </h3>
            <button type="button" onClick={() => setFormOpen(false)} className="text-slate-400 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div>
              <label className="label">Link Acquisition (Optional)</label>
              <select
                className="input"
                value={acquisitionId}
                onChange={(e) => {
                  const aid = e.target.value;
                  setAcquisitionId(aid);
                  const found = state.acquisitions.find((x) => x.id === aid);
                  if (found) {
                    setEquipmentName(found.equipmentName);
                    setManufacturer(found.manufacturer);
                    setModel(found.model);
                    setEquipmentId(found.linkedEquipmentId ?? '');
                  }
                }}
              >
                <option value="">None</option>
                {state.acquisitions.map((a) => (
                  <option key={a.id} value={a.id}>{a.id} — {a.equipmentName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Equipment Name *</label>
              <input className="input" value={equipmentName} onChange={(e) => setEquipmentName(e.target.value)} required />
            </div>
            <div>
              <label className="label">Serial Number *</label>
              <input className="input font-mono" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="e.g. TW2204-9001" required />
            </div>
            <div>
              <label className="label">Manufacturer</label>
              <input className="input" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
            </div>
            <div>
              <label className="label">Model</label>
              <input className="input" value={model} onChange={(e) => setModel(e.target.value)} />
            </div>
            <div>
              <label className="label">Inspector Name</label>
              <input className="input" value={inspectorName} onChange={(e) => setInspectorName(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 text-xs">
            {[
              ['Visual', visualInspection, setVisualInspection],
              ['Power-On', powerOnTest, setPowerOnTest],
              ['Functional', functionalTesting, setFunctionalTesting],
              ['Component', componentTesting, setComponentTesting],
              ['Spec Verify', specVerification, setSpecVerification],
            ].map(([lbl, val, setter]) => (
              <div key={lbl as string}>
                <label className="label">{lbl as string}</label>
                <select
                  className="input"
                  value={val as string}
                  onChange={(e) => (setter as (v: TestResult) => void)(e.target.value as TestResult)}
                >
                  {testOptions.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
            <input className="input" placeholder="Physical condition" value={physicalCondition} onChange={(e) => setPhysicalCondition(e.target.value)} />
            <input className="input" placeholder="Accessories verification" value={accessoriesVerification} onChange={(e) => setAccessoriesVerification(e.target.value)} />
            <input className="input" placeholder="Defects identified" value={defectsIdentified} onChange={(e) => setDefectsIdentified(e.target.value)} />
            <input className="input" placeholder="Repair requirements" value={repairRequirements} onChange={(e) => setRepairRequirements(e.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
            <div>
              <label className="label">Condition Grade</label>
              <select className="input" value={conditionGrade} onChange={(e) => setConditionGrade(e.target.value as ConditionGrade)}>
                <option value="A">A Grade — Excellent</option>
                <option value="B">B Grade — Good</option>
                <option value="C">C Grade — Fair</option>
                <option value="D">D Grade — Parts/Recycling</option>
              </select>
            </div>
            <div>
              <label className="label">Certification Status</label>
              <select className="input" value={certificationStatus} onChange={(e) => setCertificationStatus(e.target.value as CertificationStatus)}>
                <option>Pending Inspection</option>
                <option>Inspection in Progress</option>
                <option>Tested and Certified</option>
                <option>Repair Required</option>
                <option>Rejected</option>
                <option>Recycling Only</option>
              </select>
            </div>
            <div>
              <label className="label">Inspection Cost (₹)</label>
              <input type="number" className="input" value={inspectionCost} onChange={(e) => setInspectionCost(Number(e.target.value))} />
            </div>
            <div>
              <label className="label">Repair Cost (₹)</label>
              <input type="number" className="input" value={estimatedRepairCost} onChange={(e) => setEstimatedRepairCost(Number(e.target.value))} />
            </div>
          </div>

          <textarea rows={2} className="input text-xs" placeholder="Detailed inspection notes..." value={inspectionNotes} onChange={(e) => setInspectionNotes(e.target.value)} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary text-xs">Cancel</button>
            <button type="submit" className="btn-teal text-xs">Save Inspection &amp; Generate Report</button>
          </div>
        </form>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Report ID</th>
                <th className="px-4 py-3">Equipment</th>
                <th className="px-4 py-3">Inspector</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Grade</th>
                <th className="px-4 py-3">Certification</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.inspections.map((ins) => (
                <tr key={ins.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-navy-900">{ins.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{ins.equipmentName}</p>
                    <p className="font-mono text-[10px] text-slate-500">S/N: {ins.serialNumber}</p>
                  </td>
                  <td className="px-4 py-3">{ins.inspectorName}</td>
                  <td className="px-4 py-3">{formatDateIN(ins.inspectionDate)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${gradeBadgeClass(ins.conditionGrade)}`}>Grade {ins.conditionGrade}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${certBadgeClass(ins.certificationStatus)}`}>{ins.certificationStatus}</span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => setViewReport(ins)} className="btn-secondary py-1 px-2 text-xs">
                      <FileCheck2 className="h-3.5 w-3.5" /> Report
                    </button>
                    <button onClick={() => openEdit(ins)} className="btn-navy py-1 px-2 text-xs">
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {viewReport && <InspectionReportModal report={viewReport} onClose={() => setViewReport(null)} />}
    </div>
  );
};
