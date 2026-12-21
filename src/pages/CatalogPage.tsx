import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import { ConditionGrade, EquipmentCategory } from '../types';

const CATEGORIES: EquipmentCategory[] = [
  'Semiconductor Components',
  'Laboratory & Scientific Equipment',
  'Reusable E-waste & Electronics',
];

export const CatalogPage: React.FC = () => {
  const { state } = useStore();
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState<string>(params.get('category') ?? 'all');
  const [mode, setMode] = useState<string>(params.get('mode') ?? 'all');
  const [condition, setCondition] = useState<string>('all');
  const [brand, setBrand] = useState<string>('all');
  const [availability, setAvailability] = useState<string>('all');
  const [ewasteClass, setEwasteClass] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(120000);
  const [sortBy, setSortBy] = useState<string>(params.get('sort') ?? 'relevance');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const published = useMemo(() => state.equipment.filter((e) => e.published), [state.equipment]);
  const brands = useMemo(
    () => Array.from(new Set(published.map((e) => e.manufacturer))).sort(),
    [published]
  );

  const getAvailableCount = (eqId: string, eqClass?: string) =>
    state.units.filter(
      (u) =>
        u.equipmentId === eqId &&
        (u.status === 'available' || (eqClass === 'recycling_only' && u.status === 'recycling'))
    ).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = published.filter((eq) => {
      if (q) {
        const hay = `${eq.name} ${eq.manufacturer} ${eq.model} ${eq.subcategory} ${eq.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== 'all' && eq.category !== category) return false;
      if (mode === 'buy' && eq.listingType === 'rent') return false;
      if (mode === 'rent' && eq.listingType !== 'rent' && eq.listingType !== 'both') return false;
      if (mode === 'recycling' && eq.ewasteClass !== 'recycling_only' && eq.ewasteClass !== 'repairable') return false;
      if (condition !== 'all' && eq.conditionGrade !== (condition as ConditionGrade)) return false;
      if (brand !== 'all' && eq.manufacturer !== brand) return false;
      if (ewasteClass !== 'all' && eq.ewasteClass !== ewasteClass) return false;
      if (eq.listingType !== 'rent' && eq.sellingPrice > maxPrice) return false;
      if (availability === 'in_stock' && getAvailableCount(eq.id, eq.ewasteClass) <= 0) return false;
      return true;
    });

    if (sortBy === 'price_asc') list = [...list].sort((a, b) => a.sellingPrice - b.sellingPrice);
    if (sortBy === 'price_desc') list = [...list].sort((a, b) => b.sellingPrice - a.sellingPrice);
    if (sortBy === 'newest') list = [...list].sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1));
    if (sortBy === 'rent_asc') {
      list = [...list].sort((a, b) => (a.dailyRate || 99999) - (b.dailyRate || 99999));
    }
    return list;
  }, [published, query, category, mode, condition, brand, ewasteClass, maxPrice, availability, sortBy, state.units]);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setMode('all');
    setCondition('all');
    setBrand('all');
    setAvailability('all');
    setEwasteClass('all');
    setMaxPrice(120000);
    setSortBy('relevance');
    setParams({});
  };

  const FiltersPanel = (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">Filters</h3>
        <button onClick={resetFilters} className="inline-flex items-center gap-1 text-xs font-semibold text-electric-600 hover:underline">
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div>
        <label className="label">Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Transaction Type</label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            ['all', 'All'],
            ['buy', 'Buy'],
            ['rent', 'Rent'],
            ['recycling', 'Parts/Repair'],
          ].map(([val, lbl]) => (
            <button
              key={val}
              onClick={() => setMode(val)}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-semibold transition ${
                mode === val
                  ? 'border-electric-500 bg-electric-50 text-electric-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Condition Grade</label>
        <select value={condition} onChange={(e) => setCondition(e.target.value)} className="input">
          <option value="all">Any Grade</option>
          <option value="A">Grade A — Excellent</option>
          <option value="B">Grade B — Good</option>
          <option value="C">Grade C — Fair</option>
          <option value="D">Grade D — Parts / Recycling</option>
        </select>
      </div>

      <div>
        <label className="label">Manufacturer / Brand</label>
        <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input">
          <option value="all">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Availability</label>
        <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="input">
          <option value="all">Show All (incl. Sold/Rented)</option>
          <option value="in_stock">Ready / In Stock Only</option>
        </select>
      </div>

      <div>
        <label className="label">E-Waste Classification</label>
        <select value={ewasteClass} onChange={(e) => setEwasteClass(e.target.value)} className="input">
          <option value="all">All Listings</option>
          <option value="reusable">Reusable (Certified)</option>
          <option value="repairable">Repairable (Fault Listed)</option>
          <option value="recycling_only">Recycling / Parts Only</option>
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="label mb-0">Max Purchase Price</label>
          <span className="text-xs font-bold text-navy-900 tabular-nums">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min={1500}
          max={120000}
          step={1500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="mt-2 w-full accent-electric-500"
        />
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
            Verified Marketplace Catalog
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-navy-900 sm:text-3xl">
            {category === 'all' ? 'All Equipment & Components' : category}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Showing <strong className="text-navy-900">{filtered.length}</strong> of {published.length} published items • Demo INR pricing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Name, model or brand..."
              className="input pl-9"
            />
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input w-auto">
            <option value="relevance">Sort: Relevance</option>
            <option value="newest">Sort: Newest Added</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rent_asc">Rental Rate: Low to High</option>
          </select>
          <button
            onClick={() => setFiltersOpen(true)}
            className="btn-secondary py-2 px-3 text-xs lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="card sticky top-36 p-5">{FiltersPanel}</div>
        </aside>

        {/* Results */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="card flex flex-col items-center justify-center p-12 text-center">
              <p className="text-base font-bold text-navy-900">No matching equipment found</p>
              <p className="mt-1 text-xs text-slate-500">
                Try broadening your search term or resetting filters.
              </p>
              <button onClick={resetFilters} className="btn-primary mt-4 text-xs">
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((eq) => (
                <ProductCard key={eq.id} equipment={eq} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/50" onClick={() => setFiltersOpen(false)} />
          <div className="relative ml-auto h-full w-80 max-w-full overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-sm font-bold text-navy-900">Filter Equipment</span>
              <button onClick={() => setFiltersOpen(false)} className="rounded p-1 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            {FiltersPanel}
            <button onClick={() => setFiltersOpen(false)} className="btn-navy mt-6 w-full text-xs">
              Show {filtered.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
