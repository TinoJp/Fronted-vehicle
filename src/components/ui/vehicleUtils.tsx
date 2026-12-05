import { Car, Fuel, Gauge, Palette, CalendarDays } from 'lucide-react';

export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];

/** Color bucket used to pick the automotive photo for a vehicle card. */
export function vehicleImage(color: string, fallback: string): string {
  const c = color.toLowerCase();
  if (c.includes('black') || c.includes('obsidian') || c.includes('midnight')) {
    return 'https://images.pexels.com/photos/9411653/pexels-photo-9411653.jpeg?auto=compress&cs=tinysrgb&w=800';
  }
  if (c.includes('red') || c.includes('crimson')) {
    return 'https://images.pexels.com/photos/4732639/pexels-photo-4732639.jpeg?auto=compress&cs=tinysrgb&w=800';
  }
  if (c.includes('silver') || c.includes('grey') || c.includes('gray') || c.includes('celestial')) {
    return 'https://images.pexels.com/photos/26730452/pexels-photo-26730452.jpeg?auto=compress&cs=tinysrgb&w=800';
  }
  if (c.includes('white') || c.includes('pearl') || c.includes('mineral')) {
    return 'https://images.pexels.com/photos/28984433/pexels-photo-28984433.jpeg?auto=compress&cs=tinysrgb&w=800';
  }
  return fallback;
}

export function formatMileage(m: number): string {
  return `${m.toLocaleString()} mi`;
}

export function VehicleSpecRow({ icon: Icon, label }: { icon: typeof Car; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-mist-400">
      <Icon size={13} className="text-electric-300" />
      {label}
    </span>
  );
}

export function VehicleImage({ src, alt = '', className = '' }: { src?: string | null; alt?: string; className?: string }) {
  return src ? (
    <img src={src} alt={alt} className={`${className} object-cover`} loading="lazy" />
  ) : (
    <div className={`flex items-center justify-center rounded-lg bg-white/[0.04] text-mist-500 ${className}`} aria-label={alt || 'Vehicle image not added'}>
      <Car size={18} />
    </div>
  );
}

export function VehicleSpecs({
  year,
  color,
  fuelType,
  mileage,
}: {
  year?: number | null;
  color?: string | null;
  fuelType?: string | null;
  mileage?: number | null;
}) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {year != null && <VehicleSpecRow icon={CalendarDays} label={String(year)} />}
      {color && <VehicleSpecRow icon={Palette} label={color} />}
      {fuelType && <VehicleSpecRow icon={Fuel} label={fuelType} />}
      {mileage != null && <VehicleSpecRow icon={Gauge} label={formatMileage(mileage)} />}
    </div>
  );
}
