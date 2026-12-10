import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Trash2 } from 'lucide-react';
import type { Item } from '@/lib/types';
import { useApp } from '@/lib/app-context';

interface ItemCardProps {
  item: Item;
  onDelete?: (item: Item) => void;
  linkTo?: string;
}

export default function ItemCard({ item, onDelete, linkTo }: ItemCardProps) {
  const { user } = useApp();
  const isOwner = user && item.user_id === user.id;
  const href = linkTo ?? (item.type === 'lost' ? `/items/${item.id}` : `/items/${item.id}`);

  const typeBadge = item.type === 'lost' ? 'badge-rose' : 'badge-cyan';

  return (
    <div className="glass glass-hover overflow-hidden group flex flex-col">
      <Link to={href} className="block aspect-[16/10] overflow-hidden bg-night-700 relative">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <CalendarDays size={28} />
          </div>
        )}
        <span className={`badge ${typeBadge} absolute top-3 left-3 backdrop-blur-md`}>
          {item.type === 'lost' ? 'Lost' : 'Found'}
        </span>
        {item.is_demo && <span className="badge badge-slate absolute top-3 right-3 backdrop-blur-md">Demo</span>}
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-300/80">
          {item.category}
        </span>
        <Link to={href}>
          <h3 className="font-semibold text-white mt-0.5 leading-snug group-hover:text-violet-200 transition line-clamp-2">
            {item.name}
          </h3>
        </Link>
        <p className="text-xs text-slate-500 mt-2 line-clamp-2 flex-1">{item.description}</p>
        <div className="flex items-center gap-3 mt-3 text-[11px] text-slate-500">
          {item.last_seen_date && (
            <span className="flex items-center gap-1">
              <CalendarDays size={12} />
              {item.last_seen_date}
            </span>
          )}
          {item.location && (
            <span className="flex items-center gap-1 truncate">
              <MapPin size={12} />
              <span className="truncate">{item.location}</span>
            </span>
          )}
        </div>
        {isOwner && onDelete && (
          <button
            onClick={() => onDelete(item)}
            aria-label={`Delete report ${item.name}`}
            className="mt-3 self-end p-2 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-rose-500/10 transition"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  );
}
