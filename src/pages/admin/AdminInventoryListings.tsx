import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Search, X, Globe, EyeOff } from 'lucide-react';
import { useStore } from '../../store/useStore';
import {
  CertificationStatus,
  ConditionGrade,
  Equipment,
  EquipmentCategory,
  ListingType,
  UnitStatus,
} from '../../types';
import {
  certBadgeClass,
  formatINR,
  getGrossProfit,
  getLandedCost,
  getProfitMarginPct,
  getRentalContribution,
  gradeBadgeClass,
} from '../../utils/format';

export const AdminInventory: React.FC = () => {
  const { state, updateUnitStatus, addUnit, upsertEquipment, pushToast } = useStore();
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [priceEdit, setPriceEdit] = useState<Equipment | null>(null);
  const [unitAddEq, setUnitAddEq] = useState<string | null>(null);
  const [newSerial, setNewSerial] = useState('');
  const [newLoc, setNewLoc] = useState('Sanand Recovery Hub');

  // Price editor state
  const [sellPrice, setSellPrice] = useState(0);
  const [daily, setDaily] = useState(0);
  const [weekly, setWeekly] = useState(0);
  const [monthly, setMonthly] = useState(0);
  const [deposit, setDeposit] = useState(0);
  const [acqCost, setAcqCost] = useState(0);
  const [inspCost, setInspCost] = useState(0);
  const [repCost, setRepCost] = useState(0);
  const [transCost, setTransCost] = useState(0);

  const openPriceEdit = (eq: Equipment) => {
    setPriceEdit(eq);
    setSellPrice(eq.sellingPrice);
    setDaily(eq.dailyRate);
    setWeekly(eq.weeklyRate);
    setMonthly(eq.monthlyRate);
    setDeposit(eq.securityDeposit);
    setAcqCost(eq.acquisitionCost);
    setInspCost(eq.inspectionCost);
    setRepCost(eq.repairCost);
    setTransCost(eq.transportCost);
  };

  const filtered = state.equipment.filter((eq) => {
    if (catFilter !== 'all' && eq.category !== catFilter) return false;
    if (q.trim() && !`${eq.name} ${eq.sku} ${eq.model} ${eq.manufacturer}`.toLowerCase().includes(q.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Inventory, Units &amp; Profitability</h2>
          <p className="text-xs text-slate-500">
            Landed Cost = Acquisition + Inspection + Repair + Transport. Edit pricing and unit warehouse states inline.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input className="input pl-8 py-1.5 text-xs w-52" placeholder="Search SKU or name..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input py-1.5 text-xs w-auto" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
            <option value="all">All Categories</option>
            <option>Semiconductor Components</option>
            <option>Laboratory &amp; Scientific Equipment</option>
            <option>Reusable E-waste &amp; Electronics</option>
          </select>
        </div>
      </div>

      {/* Profitability Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-3 py-3">SKU / Item</th>
                <th className="px-3 py-3">Grade</th>
                <th className="px-3 py-3">Units</th>
                <th className="px-3 py-3">Landed Cost</th>
                <th className="px-3 py-3">Sell Price</th>
                <th className="px-3 py-3">Gross Profit</th>
                <th className="px-3 py-3">Margin %</th>
                <th className="px-3 py-3">Rental Contrib.</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((eq) => {
                const units = state.units.filter((u) => u.equipmentId === eq.id);
                const landed = getLandedCost(eq);
                const profit = getGrossProfit(eq);
                const margin = getProfitMarginPct(eq);
                const rentContrib = getRentalContribution(eq);
                return (
                  <React.Fragment key={eq.id}>
                    <tr className="hover:bg-slate-50">
                      <td className="px-3 py-3">
                        <p className="font-semibold text-navy-900">{eq.name}</p>
                        <p className="font-mono text-[10px] text-slate-500">{eq.sku} • {eq.certificationStatus}</p>
                      </td>
                      <td className="px-3 py-3"><span className={`badge ${gradeBadgeClass(eq.conditionGrade)}`}>{eq.conditionGrade}</span></td>
                      <td className="px-3 py-3 font-semibold tabular-nums">{units.length}</td>
                      <td className="px-3 py-3 tabular-nums">{formatINR(landed)}</td>
                      <td className="px-3 py-3 font-bold tabular-nums text-navy-900">{formatINR(eq.sellingPrice)}</td>
                      <td className={`px-3 py-3 font-bold tabular-nums ${profit >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{formatINR(profit)}</td>
                      <td className="px-3 py-3 tabular-nums">{margin.toFixed(1)}%</td>
                      <td className="px-3 py-3 font-semibold text-tealaccent-700 tabular-nums">{formatINR(rentContrib)}</td>
                      <td className="px-3 py-3 text-right space-x-1 whitespace-nowrap">
                        <button onClick={() => openPriceEdit(eq)} className="btn-secondary py-1 px-2 text-[11px]">Edit Pricing</button>
                        <button onClick={() => setUnitAddEq(unitAddEq === eq.id ? null : eq.id)} className="btn-navy py-1 px-2 text-[11px]">Units</button>
                      </td>
                    </tr>
                    {unitAddEq === eq.id && (
                      <tr className="bg-slate-50/90">
                        <td colSpan={9} className="px-4 py-3 space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {units.map((u) => (
                              <div key={u.unitId} className="flex items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-[11px]">
                                <span className="font-mono font-bold text-navy-900">{u.unitId}</span>
                                <span className="text-slate-500">({u.serialNumber})</span>
                                <select
                                  value={u.status}
                                  onChange={(e) => updateUnitStatus(u.unitId, e.target.value as UnitStatus)}
                                  className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px]"
                                >
                                  <option value="available">available</option>
                                  <option value="reserved">reserved</option>
                                  <option value="rented">rented</option>
                                  <option value="sold">sold</option>
                                  <option value="under_maintenance">under_maintenance</option>
                                  <option value="inspection_pending">inspection_pending</option>
                                  <option value="recycling">recycling</option>
                                </select>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <input className="input py-1 text-xs w-44" placeholder="New Serial Number" value={newSerial} onChange={(e) => setNewSerial(e.target.value)} />
                            <input className="input py-1 text-xs w-48" placeholder="Warehouse Location" value={newLoc} onChange={(e) => setNewLoc(e.target.value)} />
                            <button
                              onClick={() => {
                                if (!newSerial.trim()) return;
                                addUnit(eq.id, newSerial.trim(), newLoc);
                                setNewSerial('');
                              }}
                              className="btn-teal py-1 px-3 text-xs"
                            >
                              + Add Unit
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pricing Modal */}
      {priceEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <div className="w-full max-w-lg rounded-lg bg-white shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between bg-navy-900 px-5 py-3.5 text-white">
              <h3 className="text-sm font-bold">Edit Pricing &amp; Cost Breakdown — {priceEdit.sku}</h3>
              <button onClick={() => setPriceEdit(null)}><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-4 p-5 text-xs">
              <p className="font-semibold text-navy-900">{priceEdit.name}</p>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="label">Acquisition Cost ₹</label><input type="number" className="input" value={acqCost} onChange={(e) => setAcqCost(Number(e.target.value))} /></div>
                <div><label className="label">Inspection Cost ₹</label><input type="number" className="input" value={inspCost} onChange={(e) => setInspCost(Number(e.target.value))} /></div>
                <div><label className="label">Repair Cost ₹</label><input type="number" className="input" value={repCost} onChange={(e) => setRepCost(Number(e.target.value))} /></div>
                <div><label className="label">Transport Cost ₹</label><input type="number" className="input" value={transCost} onChange={(e) => setTransCost(Number(e.target.value))} /></div>
                <div><label className="label">Selling Price ₹</label><input type="number" className="input" value={sellPrice} onChange={(e) => setSellPrice(Number(e.target.value))} /></div>
                <div><label className="label">Security Deposit ₹</label><input type="number" className="input" value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} /></div>
                <div><label className="label">Daily Rental ₹</label><input type="number" className="input" value={daily} onChange={(e) => setDaily(Number(e.target.value))} /></div>
                <div><label className="label">Weekly Rental ₹</label><input type="number" className="input" value={weekly} onChange={(e) => setWeekly(Number(e.target.value))} /></div>
                <div className="col-span-2"><label className="label">Monthly Rental ₹</label><input type="number" className="input" value={monthly} onChange={(e) => setMonthly(Number(e.target.value))} /></div>
              </div>
              <div className="rounded bg-slate-50 border border-slate-200 p-3 flex justify-between">
                <span>Total Landed: <strong>{formatINR(acqCost + inspCost + repCost + transCost)}</strong></span>
                <span className="text-emerald-700">Est. Profit: <strong>{formatINR(sellPrice - (acqCost + inspCost + repCost + transCost))}</strong></span>
              </div>
              <div className="flex justify-end gap-2">
                <button onClick={() => setPriceEdit(null)} className="btn-secondary text-xs">Cancel</button>
                <button
                  onClick={() => {
                    upsertEquipment({
                      id: priceEdit.id,
                      acquisitionCost: acqCost,
                      inspectionCost: inspCost,
                      repairCost: repCost,
                      transportCost: transCost,
                      sellingPrice: sellPrice,
                      dailyRate: daily,
                      weeklyRate: weekly,
                      monthlyRate: monthly,
                      customRatePerDay: Math.round(daily * 0.85),
                      securityDeposit: deposit,
                    });
                    setPriceEdit(null);
                  }}
                  className="btn-teal text-xs"
                >
                  Save Pricing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminListings: React.FC = () => {
  const { state, upsertEquipment, deleteEquipmentListing, pushToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Equipment | null>(null);

  const [name, setName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [category, setCategory] = useState<EquipmentCategory>('Laboratory & Scientific Equipment');
  const [subcategory, setSubcategory] = useState('Testing Instruments');
  const [listingType, setListingType] = useState<ListingType>('both');
  const [grade, setGrade] = useState<ConditionGrade>('A');
  const [certStatus, setCertStatus] = useState<CertificationStatus>('Pending Inspection');
  const [sellingPrice, setSellingPrice] = useState(15000);
  const [dailyRate, setDailyRate] = useState(350);
  const [deposit, setDeposit] = useState(4000);
  const [published, setPublished] = useState(false);
  const [unitsQty, setUnitsQty] = useState(1);
  const [description, setDescription] = useState('');

  const openNew = () => {
    setEditing(null);
    setName('');
    setManufacturer('');
    setModel('');
    setCategory('Laboratory & Scientific Equipment');
    setSubcategory('Testing Instruments');
    setListingType('both');
    setGrade('B');
    setCertStatus('Pending Inspection');
    setSellingPrice(15000);
    setDailyRate(350);
    setDeposit(4000);
    setPublished(false);
    setUnitsQty(1);
    setDescription('');
    setModalOpen(true);
  };

  const openEdit = (eq: Equipment) => {
    setEditing(eq);
    setName(eq.name);
    setManufacturer(eq.manufacturer);
    setModel(eq.model);
    setCategory(eq.category);
    setSubcategory(eq.subcategory);
    setListingType(eq.listingType);
    setGrade(eq.conditionGrade);
    setCertStatus(eq.certificationStatus);
    setSellingPrice(eq.sellingPrice);
    setDailyRate(eq.dailyRate);
    setDeposit(eq.securityDeposit);
    setPublished(eq.published);
    setDescription(eq.description);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = upsertEquipment(
      {
        id: editing?.id,
        name,
        manufacturer,
        model,
        category,
        subcategory,
        listingType,
        conditionGrade: grade,
        certificationStatus: certStatus,
        sellingPrice: Number(sellingPrice),
        dailyRate: Number(dailyRate),
        weeklyRate: Number(dailyRate) * 5,
        monthlyRate: Number(dailyRate) * 15,
        customRatePerDay: Math.round(Number(dailyRate) * 0.85),
        securityDeposit: Number(deposit),
        published,
        description,
      },
      unitsQty
    );
    if (!res.ok) {
      pushToast('error', 'Certification Rule Blocked Publish', res.error);
      return;
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Product Listings Management</h2>
          <p className="text-xs text-slate-500">
            Publish certified stock, edit drafts, or manage recycling-only surplus listings.
          </p>
        </div>
        <button onClick={openNew} className="btn-primary text-xs">
          <Plus className="h-4 w-4" /> Add Equipment Listing
        </button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Certification</th>
                <th className="px-4 py-3">Visibility</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.equipment.map((eq) => (
                <tr key={eq.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img src={eq.images[0]} alt={eq.name} className="h-9 w-12 rounded object-cover border" />
                      <div>
                        <p className="font-semibold text-navy-900">{eq.name}</p>
                        <p className="font-mono text-[10px] text-slate-500">{eq.sku} • {eq.manufacturer}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{eq.subcategory}</td>
                  <td className="px-4 py-3 capitalize">{eq.listingType}</td>
                  <td className="px-4 py-3"><span className={`badge ${certBadgeClass(eq.certificationStatus)}`}>{eq.certificationStatus}</span></td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => {
                        const res = upsertEquipment({ id: eq.id, published: !eq.published, certificationStatus: eq.certificationStatus, listingType: eq.listingType, ewasteClass: eq.ewasteClass });
                        if (!res.ok) pushToast('error', 'Cannot publish yet', res.error);
                      }}
                      className={`badge cursor-pointer ${
                        eq.published ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-600 border border-slate-300'
                      }`}
                    >
                      {eq.published ? <><Globe className="h-3 w-3" /> Live</> : <><EyeOff className="h-3 w-3" /> Draft</>}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                    <button onClick={() => openEdit(eq)} className="btn-secondary py-1 px-2 text-xs"><Edit3 className="h-3.5 w-3.5" /></button>
                    <button
                      onClick={() => {
                        const res = deleteEquipmentListing(eq.id);
                        if (!res.ok) pushToast('error', 'Cannot delete', res.error);
                      }}
                      className="btn-secondary py-1 px-2 text-xs text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4">
          <form onSubmit={handleSave} className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-2xl border">
            <div className="flex items-center justify-between bg-navy-900 px-5 py-3.5 text-white">
              <h3 className="text-sm font-bold">{editing ? 'Edit Listing' : 'Add New Equipment Listing'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-4 w-4" /></button>
            </div>
            <div className="space-y-3 p-5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2"><label className="label">Equipment Name *</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} required /></div>
                <div><label className="label">Manufacturer *</label><input className="input" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} required /></div>
                <div><label className="label">Model *</label><input className="input" value={model} onChange={(e) => setModel(e.target.value)} required /></div>
                <div>
                  <label className="label">Category</label>
                  <select className="input" value={category} onChange={(e) => setCategory(e.target.value as EquipmentCategory)}>
                    <option>Semiconductor Components</option>
                    <option>Laboratory &amp; Scientific Equipment</option>
                    <option>Reusable E-waste &amp; Electronics</option>
                  </select>
                </div>
                <div><label className="label">Subcategory</label><input className="input" value={subcategory} onChange={(e) => setSubcategory(e.target.value)} /></div>
                <div>
                  <label className="label">Listing Mode</label>
                  <select className="input" value={listingType} onChange={(e) => setListingType(e.target.value as ListingType)}>
                    <option value="both">Buy &amp; Rent</option>
                    <option value="sale">Buy Only</option>
                    <option value="rent">Rent Only</option>
                    <option value="recycling">Recycling / Parts Only</option>
                  </select>
                </div>
                <div>
                  <label className="label">Condition Grade</label>
                  <select className="input" value={grade} onChange={(e) => setGrade(e.target.value as ConditionGrade)}>
                    <option value="A">A — Excellent</option>
                    <option value="B">B — Good</option>
                    <option value="C">C — Fair</option>
                    <option value="D">D — Parts/Recycling</option>
                  </select>
                </div>
                <div>
                  <label className="label">Certification Status</label>
                  <select className="input" value={certStatus} onChange={(e) => setCertStatus(e.target.value as CertificationStatus)}>
                    <option>Pending Inspection</option>
                    <option>Inspection in Progress</option>
                    <option>Tested and Certified</option>
                    <option>Repair Required</option>
                    <option>Recycling Only</option>
                  </select>
                </div>
                {!editing && (
                  <div><label className="label">Initial Units Qty</label><input type="number" min={1} className="input" value={unitsQty} onChange={(e) => setUnitsQty(Number(e.target.value))} /></div>
                )}
                <div><label className="label">Selling Price ₹</label><input type="number" className="input" value={sellingPrice} onChange={(e) => setSellingPrice(Number(e.target.value))} /></div>
                <div><label className="label">Daily Rental ₹</label><input type="number" className="input" value={dailyRate} onChange={(e) => setDailyRate(Number(e.target.value))} /></div>
                <div><label className="label">Security Deposit ₹</label><input type="number" className="input" value={deposit} onChange={(e) => setDeposit(Number(e.target.value))} /></div>
              </div>
              <textarea rows={2} className="input" placeholder="Description..." value={description} onChange={(e) => setDescription(e.target.value)} />
              <label className="flex items-center gap-2 font-medium text-navy-900">
                <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="accent-electric-500" />
                Publish live on customer marketplace (requires Tested &amp; Certified or Recycling-Only)
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary text-xs">Cancel</button>
                <button type="submit" className="btn-navy text-xs">Save Listing</button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
