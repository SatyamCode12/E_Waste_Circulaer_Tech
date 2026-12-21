import React from 'react';
import {
  X,
  Printer,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  MinusCircle,
} from 'lucide-react';
import { InspectionRecord } from '../types';
import { certBadgeClass, formatDateIN, formatINR, gradeBadgeClass, gradeLabel } from '../utils/format';

interface InspectionReportModalProps {
  report: InspectionRecord;
  onClose: () => void;
}

const TestBadge: React.FC<{ value: string }> = ({ value }) => {
  if (value === 'Pass') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-3.5 w-3.5" /> Pass
      </span>
    );
  }
  if (value === 'Fail') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200">
        <XCircle className="h-3.5 w-3.5" /> Fail
      </span>
    );
  }
  if (value === 'Partial') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 border border-amber-200">
        <AlertTriangle className="h-3.5 w-3.5" /> Partial
      </span>
    );
  }
  if (value === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-2 py-0.5 text-xs font-semibold text-sky-700 border border-sky-200">
        <Clock className="h-3.5 w-3.5" /> Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
      <MinusCircle className="h-3.5 w-3.5" /> N/A
    </span>
  );
};

export const InspectionReportModal: React.FC<InspectionReportModalProps> = ({ report, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-navy-900 px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-tealaccent-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">CircularTech Inspection &amp; Certification Report</h2>
              <p className="text-xs text-slate-300 font-mono">
                Report ID: {report.id} • Serial: {report.serialNumber}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button onClick={() => window.print()} className="btn-secondary py-1.5 px-3 text-xs">
              <Printer className="h-3.5 w-3.5" /> Print
            </button>
            <button onClick={onClose} className="rounded p-1.5 text-slate-300 hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-5 p-6">
          {/* Demo label */}
          <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
            <strong>DEMO CERTIFICATE:</strong> Sample inspection &amp; testing record generated for CircularTech demonstration.
          </div>

          {/* Summary Grid */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Equipment</p>
              <p className="mt-0.5 text-sm font-bold text-navy-900">{report.equipmentName}</p>
              <p className="text-xs text-slate-600">
                {report.manufacturer} • Model <span className="font-mono">{report.model}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-start gap-2 sm:justify-end">
              <span className={`badge ${gradeBadgeClass(report.conditionGrade)}`}>
                {gradeLabel(report.conditionGrade)}
              </span>
              <span className={`badge ${certBadgeClass(report.certificationStatus)}`}>
                {report.certificationStatus}
              </span>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Inspector</p>
              <p className="text-sm font-medium text-slate-900">{report.inspectorName}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Inspection Date</p>
              <p className="text-sm font-medium text-slate-900">{formatDateIN(report.inspectionDate)}</p>
            </div>
          </div>

          {/* Test Matrix */}
          <div>
            <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Diagnostic Verification Matrix
            </h3>
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {[
                    ['Visual Inspection', report.visualInspection],
                    ['Power-On Test', report.powerOnTest],
                    ['Functional Testing', report.functionalTesting],
                    ['Component Testing', report.componentTesting],
                    ['Technical Specification Verification', report.specVerification],
                  ].map(([label, val]) => (
                    <tr key={label} className="bg-white">
                      <td className="px-4 py-2.5 font-medium text-slate-700">{label}</td>
                      <td className="px-4 py-2.5 text-right">
                        <TestBadge value={val} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Narrative details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-md border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Physical Condition</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{report.physicalCondition}</p>
            </div>
            <div className="rounded-md border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Accessories Verified</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{report.accessoriesVerification}</p>
            </div>
            <div className="rounded-md border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Defects &amp; Missing Parts</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                <strong>Defects:</strong> {report.defectsIdentified || 'None'}
                <br />
                <strong>Missing:</strong> {report.missingParts || 'None'}
              </p>
            </div>
            <div className="rounded-md border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Repair / Service Action</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{report.repairRequirements || 'None required'}</p>
            </div>
          </div>

          <div className="rounded-md border border-slate-200 bg-slate-50 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Inspector Notes</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">{report.inspectionNotes}</p>
          </div>

          {report.photos.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Inspection Photographs
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {report.photos.map((src, i) => (
                  <img
                    key={i}
                    src={src}
                    alt={`Inspection ${i + 1}`}
                    className="h-32 w-full rounded-md border border-slate-200 object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500">
            <span>
              Inspection Lab Fee (Internal Cost): <strong className="text-slate-700">{formatINR(report.inspectionCost)}</strong>
            </span>
            <span>
              Verified at CircularTech Sanand Recovery Lab, Ahmedabad, Gujarat
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
