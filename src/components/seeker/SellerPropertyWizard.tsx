'use client';

import { useState } from 'react';
import { ArrowLeft, ImagePlus, X } from 'lucide-react';
import type { User } from '@/types';
import type { CreateRequirementInput } from '@/lib/validation/schemas';
import { LOCALITIES, LISTING_AMENITIES, formatINR } from '@/lib/matching';
import { uploadMediaFile } from '@/lib/storage/client-compress';
import { PropertyImage } from '@/components/PropertyImage';

interface SellerPropertyWizardProps {
  user: User;
  onCancel: () => void;
  onSubmit: (payload: CreateRequirementInput) => Promise<void>;
}

export function SellerPropertyWizard({ user, onCancel, onSubmit }: SellerPropertyWizardProps) {
  const [title, setTitle] = useState('');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [pincode, setPincode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [askingPrice, setAskingPrice] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [areaSqFt, setAreaSqFt] = useState('');
  const [floorInfo, setFloorInfo] = useState('');
  const [propertyAge, setPropertyAge] = useState('');
  const [availableFrom, setAvailableFrom] = useState('Immediate');
  const [furnishing, setFurnishing] = useState<'Furnished' | 'Semi-furnished' | 'Unfurnished'>('Semi-furnished');
  const [parking, setParking] = useState('');
  const [balconies, setBalconies] = useState('');
  const [description, setDescription] = useState('');
  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [commissionType, setCommissionType] = useState<'fixed' | 'percentage'>('percentage');
  const [commissionAmount, setCommissionAmount] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setError('');
    setUploading(true);
    try {
      const remaining = Math.max(0, 15 - images.length);
      const selected = Array.from(files).slice(0, remaining);
      const uploaded = await Promise.all(selected.map((file) =>
        uploadMediaFile({ file, purpose: 'seller-property' })
      ));
      setImages((previous) => [...previous, ...uploaded.map((file) => file.url)]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Unable to upload photos.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (images.length === 0) {
      setError('Add at least one property photo.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        kind: 'selling',
        locality,
        bedrooms: Number(bedrooms),
        furnishing,
        amenities,
        sellerCommissionType: commissionType,
        sellerCommissionAmount: Number(commissionAmount),
        sellerProperty: {
          title: title.trim(),
          address: address.trim(),
          pincode: pincode.trim() || undefined,
          landmark: landmark.trim() || undefined,
          askingPrice: Number(askingPrice),
          bathrooms: Number(bathrooms),
          areaSqFt: Number(areaSqFt),
          floorInfo: floorInfo.trim(),
          propertyAge: propertyAge.trim() || undefined,
          availableFrom: availableFrom.trim() || 'Immediate',
          parking: parking.trim() || undefined,
          balconies: balconies ? Number(balconies) : undefined,
          description: description.trim(),
          images,
        },
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to post your property.');
      setSubmitting(false);
    }
  };

  const toggleAmenity = (item: string) => setAmenities((current) =>
    current.includes(item) ? current.filter((value) => value !== item) : [...current, item]
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 pb-24 sm:px-6 sm:py-10 md:pb-12">
      <button type="button" onClick={onCancel} className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#5E687A] hover:text-[#0B1324]">
        <ArrowLeft className="h-4 w-4" /><span>Back</span>
      </button>
      <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl border border-[#E6E9EF] bg-white p-5 shadow-[0_12px_32px_-4px_rgba(11,19,36,0.08)] sm:p-8">
        <header>
          <p className="text-xs font-semibold text-[#1A56FF]">SELL YOUR FLAT</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#0B1324]">Find a broker to sell on your behalf</h1>
          <p className="mt-2 text-sm text-[#5E687A]">Share the property details and commission you are offering. Interested Bengaluru brokers can contact you here to discuss terms.</p>
        </header>

        <section className="space-y-4 border-t border-[#E6E9EF] pt-5">
          <h2 className="font-display text-lg font-bold text-[#0B1324]">Property details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 sm:col-span-2"><span className="text-xs font-semibold text-[#5E687A]">Listing title</span><input required minLength={3} maxLength={180} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="E.g. Bright 2 BHK near Manyata Tech Park" className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Locality</span><select required value={locality} onChange={(e) => setLocality(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm"><option value="" disabled>Select a Bengaluru locality</option>{LOCALITIES.map((place) => <option key={place}>{place}</option>)}</select></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Pincode</span><input value={pincode} onChange={(e) => setPincode(e.target.value)} maxLength={16} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5 sm:col-span-2"><span className="text-xs font-semibold text-[#5E687A]">Property address (shared privately with brokers)</span><input required minLength={3} maxLength={300} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Apartment or society and street" className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5 sm:col-span-2"><span className="text-xs font-semibold text-[#5E687A]">Nearby landmark</span><input value={landmark} onChange={(e) => setLandmark(e.target.value)} maxLength={160} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
          </div>
        </section>

        <section className="space-y-4 border-t border-[#E6E9EF] pt-5">
          <h2 className="font-display text-lg font-bold text-[#0B1324]">Specifications and pricing</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Asking price (₹)</span><input required type="number" min={1} max={2000000000} value={askingPrice} onChange={(e) => setAskingPrice(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" />{askingPrice && Number(askingPrice) > 0 && <span className="text-xs text-[#1A56FF]">{formatINR(Number(askingPrice), 'buy')}</span>}</label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Bedrooms (BHK)</span><input required type="number" min={0} max={15} value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Bathrooms</span><input required type="number" min={0} max={15} value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Area (sq. ft)</span><input required type="number" min={1} max={100000} value={areaSqFt} onChange={(e) => setAreaSqFt(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Floor</span><input required value={floorInfo} onChange={(e) => setFloorInfo(e.target.value)} placeholder="E.g. 3rd of 12 floors" className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Furnishing</span><select value={furnishing} onChange={(e) => setFurnishing(e.target.value as typeof furnishing)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm"><option>Furnished</option><option>Semi-furnished</option><option>Unfurnished</option></select></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Property age</span><input value={propertyAge} onChange={(e) => setPropertyAge(e.target.value)} placeholder="E.g. 3 years" className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Available to show from</span><input value={availableFrom} onChange={(e) => setAvailableFrom(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Parking</span><input value={parking} onChange={(e) => setParking(e.target.value)} placeholder="E.g. 1 covered car" className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
            <label className="space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Balconies</span><input type="number" min={0} max={20} value={balconies} onChange={(e) => setBalconies(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-3 text-sm" /></label>
          </div>
          <div><p className="mb-2 text-xs font-semibold text-[#5E687A]">Amenities</p><div className="flex flex-wrap gap-2">{LISTING_AMENITIES.map((item) => <button key={item} type="button" onClick={() => toggleAmenity(item)} className={`rounded-full border px-3 py-1.5 text-xs ${amenities.includes(item) ? 'border-[#1A56FF] bg-[#EEF3FF] text-[#1A56FF]' : 'border-[#E6E9EF] text-[#5E687A]'}`}>{item}</button>)}</div></div>
          <label className="block space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">Property description</span><textarea rows={4} maxLength={4000} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] p-3 text-sm" /></label>
        </section>

        <section className="space-y-3 border-t border-[#E6E9EF] pt-5">
          <h2 className="font-display text-lg font-bold text-[#0B1324]">Property photos</h2>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E6E9EF] bg-[#F7F8FA] px-4 py-3 text-sm font-semibold text-[#0B1324]"><ImagePlus className="h-4 w-4 text-[#1A56FF]" />{uploading ? 'Uploading...' : 'Add photos'}<input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => { void handleImages(e.target.files); e.currentTarget.value = ''; }} /></label>
          {images.length > 0 && <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{images.map((image, index) => <div key={`${image}-${index}`} className="relative aspect-[4/3] overflow-hidden rounded-xl"><PropertyImage src={image} alt={`${title || 'Property'} photo ${index + 1}`} className="h-full w-full" /><button type="button" aria-label="Remove photo" onClick={() => setImages((current) => current.filter((_, photoIndex) => photoIndex !== index))} className="absolute right-2 top-2 rounded-full bg-white p-1"><X className="h-4 w-4" /></button></div>)}</div>}
        </section>

        <section className="space-y-4 rounded-2xl border border-[#D8E2FF] bg-[#F5F7FF] p-4 sm:p-5">
          <h2 className="font-display text-lg font-bold text-[#0B1324]">Commission you are offering</h2>
          <p className="text-sm text-[#5E687A]">Brokers can respond with this rate or negotiate another rate with you through chat. Agree on the final terms in writing before appointing a broker.</p>
          <div className="flex flex-wrap gap-2">{(['percentage', 'fixed'] as const).map((type) => <button type="button" key={type} onClick={() => { if (type !== commissionType) setCommissionAmount(''); setCommissionType(type); }} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${commissionType === type ? 'border-[#1A56FF] bg-white text-[#1A56FF]' : 'border-[#E6E9EF] bg-white text-[#5E687A]'}`}>{type === 'percentage' ? 'Percentage' : 'Fixed amount'}</button>)}</div>
          <label className="block max-w-xs space-y-1.5"><span className="text-xs font-semibold text-[#5E687A]">{commissionType === 'percentage' ? 'Commission rate (%)' : 'Commission amount (₹)'}</span><input required type="number" min="0.1" max={commissionType === 'percentage' ? 10 : 100000000} step={commissionType === 'percentage' ? 0.1 : 5000} value={commissionAmount} onChange={(e) => setCommissionAmount(e.target.value)} className="h-11 w-full rounded-xl border border-[#E6E9EF] bg-white px-3 text-sm" /></label>
          <p className="text-xs font-medium text-[#0B1324]">Owner: {user.name} · Brokers will message you here to discuss representation.</p>
        </section>

        {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3 border-t border-[#E6E9EF] pt-5"><button type="button" onClick={onCancel} className="h-11 rounded-xl border border-[#E6E9EF] px-5 text-sm font-semibold text-[#5E687A]">Cancel</button><button type="submit" disabled={submitting || uploading} className="h-11 rounded-xl bg-[#1A56FF] px-6 text-sm font-semibold text-white disabled:opacity-60">{submitting ? 'Posting...' : 'Post to broker leads'}</button></div>
      </form>
    </div>
  );
}
