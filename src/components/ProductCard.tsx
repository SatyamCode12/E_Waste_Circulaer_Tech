import React from 'react';
import { Link } from 'react-router-dom';
import {
  Heart,
  ShoppingCart,
  ShieldCheck,
  AlertTriangle,
  Recycle,
  CalendarClock,
  Eye,
} from 'lucide-react';
import { Equipment } from '../types';
import { useStore } from '../store/useStore';
import { formatINR, gradeBadgeClass } from '../utils/format';

interface ProductCardProps {
  equipment: Equipment;
}

export const ProductCard: React.FC<ProductCardProps> = ({ equipment }) => {
  const { state, toggleWishlist, addToCart } = useStore();
  const isWished = state.wishlist.includes(equipment.id);

  const units = state.units.filter((u) => u.equipmentId === equipment.id);
  const availableCount = units.filter(
    (u) => u.status === 'available' || (equipment.ewasteClass === 'recycling_only' && u.status === 'recycling')
  ).length;
  const rentedCount = units.filter((u) => u.status === 'rented').length;
  const reservedCount = units.filter((u) => u.status === 'reserved').length;

  const isRecycling = equipment.ewasteClass === 'recycling_only' || equipment.certificationStatus === 'Recycling Only';
  const isRepairable = equipment.ewasteClass === 'repairable' || equipment.certificationStatus === 'Repair Required';
  const isCertified = equipment.certificationStatus === 'Tested and Certified';

  const statusPill = () => {
    if (isRecycling) {
      return (
        <span className="badge bg-slate-800 text-white">
          <Recycle className="h-3 w-3" /> Recycling / Parts Only
        </span>
      );
    }
    if (isRepairable) {
      return (
        <span className="badge bg-orange-600 text-white">
          <AlertTriangle className="h-3 w-3" /> Repair Required
        </span>
      );
    }
    if (isCertified) {
      return (
        <span className="badge bg-tealaccent-600 text-white">
          <ShieldCheck className="h-3 w-3" /> Certified Working
        </span>
      );
    }
    return (
      <span className="badge bg-amber-500 text-white">
        {equipment.certificationStatus}
      </span>
    );
  };

  return (
    <div className="card group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 border-b border-slate-100">
        <Link to={`/equipment/${equipment.id}`} className="block h-full w-full">
          <img
            src={equipment.images[0]}
            alt={equipment.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {statusPill()}
        </div>
        <button
          onClick={() => toggleWishlist(equipment.id)}
          aria-label="Toggle wishlist"
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 shadow-sm transition ${
            isWished ? 'border-rose-200 text-rose-500' : 'border-slate-200 text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWished ? 'fill-current' : ''}`} />
        </button>
        <span className={`badge absolute bottom-2.5 left-2.5 shadow-sm ${gradeBadgeClass(equipment.conditionGrade)}`}>
          Grade {equipment.conditionGrade}
        </span>
        {availableCount > 0 ? (
          <span className="badge absolute bottom-2.5 right-2.5 bg-white/95 text-emerald-700 border border-emerald-200 shadow-sm">
            {availableCount} {isRecycling ? 'lot' : 'unit'}{availableCount > 1 ? 's' : ''} ready
          </span>
        ) : rentedCount > 0 ? (
          <span className="badge absolute bottom-2.5 right-2.5 bg-white/95 text-blue-700 border border-blue-200 shadow-sm">
            Currently Rented
          </span>
        ) : reservedCount > 0 ? (
          <span className="badge absolute bottom-2.5 right-2.5 bg-white/95 text-amber-700 border border-amber-200 shadow-sm">
            Reserved
          </span>
        ) : (
          <span className="badge absolute bottom-2.5 right-2.5 bg-white/95 text-slate-600 border border-slate-300 shadow-sm">
            Sold Out
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
          <span className="truncate uppercase tracking-wide">{equipment.manufacturer}</span>
          <span className="font-mono text-slate-400">{equipment.model}</span>
        </div>

        <Link
          to={`/equipment/${equipment.id}`}
          className="line-clamp-2 text-sm font-semibold leading-snug text-navy-900 transition hover:text-electric-600"
        >
          {equipment.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">
            {equipment.subcategory}
          </span>
          {equipment.supplierCity && (
            <span className="truncate">• Ex-{equipment.supplierCity}</span>
          )}
        </div>

        {/* Pricing */}
        <div className="mt-auto pt-3.5">
          <div className="grid grid-cols-2 gap-2 rounded-md border border-slate-100 bg-slate-50/80 p-2.5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                {isRecycling ? 'Parts / Lot' : 'Buy Price'}
              </p>
              <p className="text-sm font-bold text-navy-900 tabular-nums">
                {equipment.listingType === 'rent' ? 'Rent Only' : formatINR(equipment.sellingPrice)}
              </p>
            </div>
            <div className="border-l border-slate-200 pl-2">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Rent From
              </p>
              {equipment.dailyRate > 0 && (equipment.listingType === 'rent' || equipment.listingType === 'both') ? (
                <p className="text-sm font-bold text-electric-600 tabular-nums">
                  {formatINR(equipment.dailyRate)}
                  <span className="text-[10px] font-medium text-slate-500">/day</span>
                </p>
              ) : (
                <p className="text-xs font-medium text-slate-400">Purchase only</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-3 flex items-center gap-2">
            <Link
              to={`/equipment/${equipment.id}`}
              className="btn-secondary flex-1 py-2 text-xs"
            >
              <Eye className="h-3.5 w-3.5" />
              Details
            </Link>
            {equipment.listingType === 'rent' ? (
              <Link
                to={`/equipment/${equipment.id}?action=rent`}
                className="btn-primary flex-1 py-2 text-xs"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Rent
              </Link>
            ) : (
              <button
                onClick={() => addToCart(equipment.id, 1)}
                disabled={availableCount <= 0}
                className="btn-navy flex-1 py-2 text-xs"
              >
                <ShoppingCart className="h-3.5 w-3.5" />
                {availableCount > 0 ? 'Add' : 'Out'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
