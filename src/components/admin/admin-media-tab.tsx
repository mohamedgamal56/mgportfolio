'use client';

import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  FolderTree,
  GripVertical,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { revalidatePortfolio } from '@/app/actions';
import { createSupabaseBrowserClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  cn,
  extractYouTubeId,
  getYouTubeThumbUrl,
  isYouTubeShortsInput,
} from '@/lib/utils';
import type {
  AspectRatio,
  MediaItem,
  MediaType,
  PortfolioFolder,
  PortfolioSection,
} from '@/types/portfolio';
import { persistMediaOrder, slugifyId, uploadPortfolioFile } from './admin-helpers';

type MediaViewMode = 'grid' | 'list' | 'grouped';

const VIEW_MODE_STORAGE_KEY = 'mg_admin_media_view';

function getGroupKey(item: MediaItem): string {
  return `${item.section_id}::${item.folder_id || '__direct__'}`;
}

export function AdminMediaTab({
  sections,
  folders,
  mediaItems,
  onMediaChange,
  onNotify,
}: {
  sections: PortfolioSection[];
  folders: PortfolioFolder[];
  mediaItems: MediaItem[];
  onMediaChange: (next: MediaItem[]) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}) {
  const [filterSection, setFilterSection] = useState<string>('all');
  const [filterFolder, setFilterFolder] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<MediaViewMode>('grid');
  const [formOpen, setFormOpen] = useState(false);

  // Drag & Drop state
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Add / Edit form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [sectionId, setSectionId] = useState(sections[0]?.id || 'social');
  const [folderId, setFolderId] = useState<string>('');
  const [mediaType, setMediaType] = useState<MediaType>('youtube');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [customThumbUrl, setCustomThumbUrl] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [groupLabelAr, setGroupLabelAr] = useState('');
  const [roleTagsAr, setRoleTagsAr] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
      if (saved === 'grid' || saved === 'list' || saved === 'grouped') {
        setViewMode(saved);
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  const handleViewModeChange = (mode: MediaViewMode) => {
    setViewMode(mode);
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage access issues
    }
  };

  const sectionMap = useMemo(
    () => new Map(sections.map((s) => [s.id, s])),
    [sections]
  );

  const folderMap = useMemo(
    () => new Map(folders.map((f) => [f.id, f])),
    [folders]
  );

  const sectionFolders = useMemo(
    () => folders.filter((f) => f.section_id === sectionId),
    [folders, sectionId]
  );

  const availableFilterFolders = useMemo(
    () =>
      filterSection === 'all'
        ? folders
        : folders.filter((f) => f.section_id === filterSection),
    [folders, filterSection]
  );

  // Sibling lists grouped by (section_id, folder_id) sorted by sort_order ASC
  const groupSiblingsMap = useMemo(() => {
    const map = new Map<string, MediaItem[]>();
    for (const item of mediaItems) {
      const key = getGroupKey(item);
      const list = map.get(key) || [];
      list.push(item);
      map.set(key, list);
    }
    for (const [key, list] of map.entries()) {
      map.set(
        key,
        [...list].sort((a, b) => a.sort_order - b.sort_order)
      );
    }
    return map;
  }, [mediaItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mediaItems
      .filter((m) => {
        if (filterSection !== 'all' && m.section_id !== filterSection) {
          return false;
        }
        if (filterFolder === '__direct__' && m.folder_id) {
          return false;
        }
        if (
          filterFolder !== 'all' &&
          filterFolder !== '__direct__' &&
          m.folder_id !== filterFolder
        ) {
          return false;
        }
        if (q) {
          const hay = [
            m.title_ar,
            m.title_en,
            m.youtube_id,
            m.role_tags_ar,
            m.group_label_ar,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const secOrderA = sectionMap.get(a.section_id)?.sort_order ?? 999;
        const secOrderB = sectionMap.get(b.section_id)?.sort_order ?? 999;
        if (secOrderA !== secOrderB) return secOrderA - secOrderB;
        const folOrderA = a.folder_id ? (folderMap.get(a.folder_id)?.sort_order ?? 999) : 0;
        const folOrderB = b.folder_id ? (folderMap.get(b.folder_id)?.sort_order ?? 999) : 0;
        if (folOrderA !== folOrderB) return folOrderA - folOrderB;
        return a.sort_order - b.sort_order;
      });
  }, [mediaItems, filterSection, filterFolder, searchQuery, sectionMap, folderMap]);

  const groupedSections = useMemo(() => {
    const groups: Array<{
      key: string;
      section: PortfolioSection | undefined;
      folder: PortfolioFolder | undefined;
      items: MediaItem[];
    }> = [];
    const indexByKey = new Map<string, number>();

    for (const item of filteredItems) {
      const key = getGroupKey(item);
      const existingIdx = indexByKey.get(key);
      if (existingIdx !== undefined) {
        groups[existingIdx].items.push(item);
      } else {
        indexByKey.set(key, groups.length);
        groups.push({
          key,
          section: sectionMap.get(item.section_id),
          folder: item.folder_id ? folderMap.get(item.folder_id) : undefined,
          items: [item],
        });
      }
    }
    return groups;
  }, [filteredItems, sectionMap, folderMap]);

  const handleYoutubeInputChange = (val: string) => {
    setYoutubeInput(val);
    if (!editingId && isYouTubeShortsInput(val)) {
      setAspectRatio('9:16');
    } else if (!editingId && val.includes('watch?v=')) {
      setAspectRatio('16:9');
    }
  };

  const resetForm = (closeForm = false) => {
    setEditingId(null);
    setYoutubeInput('');
    setImageUrl('');
    setCustomThumbUrl('');
    setTitleAr('');
    setTitleEn('');
    setGroupLabelAr('');
    setRoleTagsAr('');
    setIsFeatured(false);
    if (closeForm) {
      setFormOpen(false);
    }
  };

  const startEdit = (item: MediaItem) => {
    setEditingId(item.id);
    setSectionId(item.section_id);
    setFolderId(item.folder_id || '');
    setMediaType(item.media_type);
    setAspectRatio(item.aspect_ratio);
    setYoutubeInput(item.youtube_id || '');
    setImageUrl(item.image_url || '');
    setCustomThumbUrl(item.custom_thumb_url || '');
    setTitleAr(item.title_ar || '');
    setTitleEn(item.title_en || '');
    setGroupLabelAr(item.group_label_ar || '');
    setRoleTagsAr(item.role_tags_ar || '');
    setIsFeatured(item.is_featured);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUploadThumbOrImage = async (
    target: 'thumb' | 'image',
    file: File | undefined
  ) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPortfolioFile(file, target === 'thumb' ? 'thumbs' : 'results');
      if (target === 'thumb') setCustomThumbUrl(url);
      else setImageUrl(url);
      onNotify('تم رفع الصورة بنجاح');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل رفع الصورة', true);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const parsedYtId = mediaType === 'youtube' ? extractYouTubeId(youtubeInput) : null;
      if (mediaType === 'youtube' && !parsedYtId) {
        onNotify('رابط أو ID اليوتيوب غير صحيح — تأكد من لصق رابط فيديو يوتيوب صحيح.', true);
        setSaving(false);
        return;
      }

      const existing = editingId ? mediaItems.find((m) => m.id === editingId) : null;
      const targetFolder = folderId || null;
      const targetSiblings = mediaItems.filter(
        (m) => m.section_id === sectionId && (m.folder_id || null) === targetFolder
      );
      const maxSort = targetSiblings.reduce((max, m) => Math.max(max, m.sort_order), 0);

      const item: MediaItem = {
        id: editingId || slugifyId(titleEn || titleAr || parsedYtId || 'media', 'vid'),
        section_id: sectionId,
        folder_id: targetFolder,
        media_type: mediaType,
        aspect_ratio: aspectRatio,
        youtube_id: parsedYtId,
        image_url: mediaType === 'image' ? imageUrl.trim() || null : null,
        custom_thumb_url: customThumbUrl.trim() || null,
        title_ar: titleAr.trim() || null,
        title_en: (titleEn || titleAr).trim() || null,
        group_label_ar: groupLabelAr.trim() || null,
        group_label_en: groupLabelAr.trim() || null,
        role_tags_ar: roleTagsAr.trim() || null,
        role_tags_en: roleTagsAr.trim() || null,
        is_featured: isFeatured,
        sort_order: existing ? existing.sort_order : maxSort + 1,
        is_visible: existing ? existing.is_visible : true,
      };

      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        const { error } = await supabase
          .from('media_items')
          .upsert(item, { onConflict: 'id' });
        if (error) throw new Error(error.message);
        await revalidatePortfolio();
      }

      const nextList = editingId
        ? mediaItems.map((m) => (m.id === editingId ? item : m))
        : [...mediaItems, item];
      onMediaChange(nextList);
      resetForm(true);
      onNotify(editingId ? 'تم تحديث العمل بنجاح' : 'تمت إضافة العمل الجديد للموقع بنجاح!');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر الحفظ', true);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleProp = async (
    item: MediaItem,
    prop: 'is_visible' | 'is_featured'
  ) => {
    const nextVal = !item[prop];
    onMediaChange(
      mediaItems.map((m) => (m.id === item.id ? { ...m, [prop]: nextVal } : m))
    );
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.from('media_items').update({ [prop]: nextVal }).eq('id', item.id);
      await revalidatePortfolio();
    }
    onNotify('تم التحديث');
  };

  const applyGroupReorder = async (groupKey: string, nextSiblings: MediaItem[]) => {
    const oldSortById = new Map(mediaItems.map((m) => [m.id, m.sort_order]));
    const renumbered = nextSiblings.map((m, idx) => ({
      ...m,
      sort_order: idx + 1,
    }));

    const changed = renumbered
      .filter((m) => m.sort_order !== oldSortById.get(m.id))
      .map((m) => ({ id: m.id, sort_order: m.sort_order }));

    if (changed.length === 0) return;

    let ptr = 0;
    const nextList = mediaItems.map((m) =>
      getGroupKey(m) === groupKey ? renumbered[ptr++] : m
    );
    onMediaChange(nextList);

    try {
      await persistMediaOrder(changed);
      onNotify('تم حفظ الترتيب الجديد');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ الترتيب', true);
    }
  };

  const reorderWithinGroup = async (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    const sourceItem = mediaItems.find((m) => m.id === sourceId);
    const targetItem = mediaItems.find((m) => m.id === targetId);
    if (!sourceItem || !targetItem) return;

    const sourceGroup = getGroupKey(sourceItem);
    const targetGroup = getGroupKey(targetItem);
    if (sourceGroup !== targetGroup) {
      onNotify('يمكن إعادة الترتيب داخل نفس القسم والمجلد فقط', true);
      return;
    }

    const siblings = [...(groupSiblingsMap.get(sourceGroup) || [])];
    const fromIdx = siblings.findIndex((m) => m.id === sourceId);
    const toIdx = siblings.findIndex((m) => m.id === targetId);
    if (fromIdx === -1 || toIdx === -1 || fromIdx === toIdx) return;

    const [moved] = siblings.splice(fromIdx, 1);
    siblings.splice(toIdx, 0, moved);
    await applyGroupReorder(sourceGroup, siblings);
  };

  const handleMove = async (item: MediaItem, dir: 'up' | 'down') => {
    const key = getGroupKey(item);
    const siblings = [...(groupSiblingsMap.get(key) || [])];
    const idx = siblings.findIndex((m) => m.id === item.id);
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx === -1 || targetIdx < 0 || targetIdx >= siblings.length) return;

    const [moved] = siblings.splice(idx, 1);
    siblings.splice(targetIdx, 0, moved);
    await applyGroupReorder(key, siblings);
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`حذف "${item.title_ar || item.youtube_id}"؟`)) return;
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.from('media_items').delete().eq('id', item.id);
      await revalidatePortfolio();
    }
    onMediaChange(mediaItems.filter((m) => m.id !== item.id));
    onNotify('تم حذف العنصر');
  };

  const getSiblingPosition = (item: MediaItem) => {
    const siblings = groupSiblingsMap.get(getGroupKey(item)) || [];
    const index = siblings.findIndex((m) => m.id === item.id);
    return {
      isFirst: index <= 0,
      isLast: index === -1 || index >= siblings.length - 1,
      position: index + 1,
      total: siblings.length,
    };
  };

  const getDragProps = (item: MediaItem) => ({
    draggable: true,
    onDragStart: (e: React.DragEvent<HTMLElement>) => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', item.id);
      setDraggedId(item.id);
    },
    onDragOver: (e: React.DragEvent<HTMLElement>) => {
      if (!draggedId || draggedId === item.id) return;
      const draggedItem = mediaItems.find((m) => m.id === draggedId);
      if (draggedItem && getGroupKey(draggedItem) === getGroupKey(item)) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (dragOverId !== item.id) {
          setDragOverId(item.id);
        }
      }
    },
    onDragLeave: (e: React.DragEvent<HTMLElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        setDragOverId((prev) => (prev === item.id ? null : prev));
      }
    },
    onDrop: async (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      const sourceId = draggedId || e.dataTransfer.getData('text/plain');
      setDraggedId(null);
      setDragOverId(null);
      if (sourceId) {
        await reorderWithinGroup(sourceId, item.id);
      }
    },
    onDragEnd: () => {
      setDraggedId(null);
      setDragOverId(null);
    },
  });

  const renderItemActions = (item: MediaItem, compact = false) => {
    const { isFirst, isLast } = getSiblingPosition(item);
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => handleMove(item, 'up')}
          className="rounded-lg border border-white/10 p-1.5 text-slate-300 transition hover:border-tealAccent hover:text-tealAccent disabled:cursor-not-allowed disabled:opacity-30"
          title="تحريك للأعلى داخل المجلد"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={isLast}
          onClick={() => handleMove(item, 'down')}
          className="rounded-lg border border-white/10 p-1.5 text-slate-300 transition hover:border-tealAccent hover:text-tealAccent disabled:cursor-not-allowed disabled:opacity-30"
          title="تحريك للأسفل داخل المجلد"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleToggleProp(item, 'is_featured')}
          className={cn(
            'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition',
            item.is_featured
              ? 'border-amberAccent/50 bg-amberAccent/15 text-amberAccent'
              : 'border-white/15 text-slate-400 hover:border-white/30'
          )}
        >
          <Sparkles className="h-3 w-3" />
          {!compact && <span>مختار</span>}
        </button>
        <button
          type="button"
          onClick={() => handleToggleProp(item, 'is_visible')}
          className={cn(
            'inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition',
            item.is_visible
              ? 'border-tealAccent/40 text-tealAccent'
              : 'border-white/15 text-slate-400 hover:border-white/30'
          )}
        >
          {item.is_visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
          <span>{item.is_visible ? 'ظاهر' : 'مخفي'}</span>
        </button>
        <button
          type="button"
          onClick={() => startEdit(item)}
          className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-bold text-slate-200 transition hover:border-tealAccent hover:text-tealAccent"
        >
          تعديل
        </button>
        <button
          type="button"
          onClick={() => handleDelete(item)}
          className="rounded-lg border border-red-500/30 p-1.5 text-red-400 transition hover:bg-red-500/15"
          title="حذف"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  };

  const renderMediaCard = (item: MediaItem) => {
    const sec = sectionMap.get(item.section_id);
    const fol = item.folder_id ? folderMap.get(item.folder_id) : undefined;
    const thumb =
      item.custom_thumb_url ||
      item.image_url ||
      (item.youtube_id ? getYouTubeThumbUrl(item.youtube_id) : null);
    const { position, total } = getSiblingPosition(item);
    const isDragging = draggedId === item.id;
    const isDragOver = dragOverId === item.id;

    return (
      <div
        key={item.id}
        {...getDragProps(item)}
        className={cn(
          'group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-black/40 transition',
          isDragging && 'opacity-45 scale-[0.98]',
          isDragOver && 'border-tealAccent ring-2 ring-tealAccent/70 bg-tealAccent/5'
        )}
      >
        <div>
          <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-[#050c0a]">
            {thumb ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={thumb}
                alt={item.title_ar || ''}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
                {item.media_type}
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/45" />

            {/* Top bar: Drag handle + Order badge + Ratio */}
            <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
              <span
                className="inline-flex cursor-grab items-center gap-1 rounded-lg border border-white/15 bg-black/65 px-2 py-1 text-[10px] font-bold text-slate-200 backdrop-blur-md active:cursor-grabbing"
                title="اسحب للترتيب"
              >
                <GripVertical className="h-3.5 w-3.5 text-tealAccent" />
                <span>
                  #{position}/{total}
                </span>
              </span>
              <span className="rounded-md border border-white/15 bg-black/65 px-2 py-0.5 text-[10px] font-bold text-slate-300 backdrop-blur-md">
                {item.aspect_ratio}
              </span>
            </div>

            {/* Bottom tags */}
            <div className="absolute inset-x-2.5 bottom-2 flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="rounded bg-tealAccent/20 px-1.5 py-0.5 font-bold text-tealAccent backdrop-blur-sm">
                {sec?.title_ar || item.section_id}
              </span>
              {fol && (
                <span className="rounded bg-black/70 px-1.5 py-0.5 text-slate-200 backdrop-blur-sm">
                  {fol.title_ar}
                </span>
              )}
            </div>
          </div>

          <div className="p-3.5">
            <h4 className="line-clamp-1 text-sm font-bold text-white">
              {item.title_ar || item.youtube_id || 'بدون عنوان'}
            </h4>
            {item.role_tags_ar ? (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                {item.role_tags_ar}
              </p>
            ) : (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                {item.youtube_id || item.media_type}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 bg-white/[0.02] px-3 py-2.5">
          {renderItemActions(item)}
        </div>
      </div>
    );
  };

  const previewYt = extractYouTubeId(youtubeInput);

  return (
    <div className="space-y-6">
      {/* Collapsible Add / Edit Header Bar */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-tealAccent/35 bg-tealAccent/10 text-tealAccent">
              <Plus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white sm:text-base">
                {editingId ? 'تعديل العمل المحدد' : 'إضافة فيديو أو صورة جديدة'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {formOpen
                  ? 'أدخل بيانات الفيديو أو الصورة واضغط حفظ'
                  : 'اضغط لفتح نموذج الإضافة أو اختر "تعديل" من أي عمل بالأسفل'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm(true)}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:border-red-400 hover:text-red-300"
              >
                <X className="h-3.5 w-3.5" />
                <span>إلغاء التعديل</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-tealAccent/40 bg-tealAccent/10 px-4 py-1.5 text-xs font-bold text-tealAccent transition hover:bg-tealAccent hover:text-obsidian"
            >
              {formOpen ? (
                <>
                  <ChevronUp className="h-4 w-4" />
                  <span>إخفاء النموذج</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-4 w-4" />
                  <span>+ إضافة فيديو أو صورة جديدة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {formOpen && (
          <form
            onSubmit={handleSaveItem}
            className="border-t border-white/10 p-5 sm:p-6 space-y-4"
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-slate-300">القسم الرئيسي</label>
                <select
                  value={sectionId}
                  onChange={(e) => {
                    setSectionId(e.target.value);
                    setFolderId('');
                  }}
                  className="w-full rounded-xl border border-white/15 bg-[#081310] px-3 py-2 text-xs text-white"
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title_ar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  المجلد الفرعي (اختياري)
                </label>
                <select
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#081310] px-3 py-2 text-xs text-white"
                >
                  <option value="">بدون مجلد (مباشر في القسم)</option>
                  {sectionFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title_ar}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">النوع</label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as MediaType)}
                  className="w-full rounded-xl border border-white/15 bg-[#081310] px-3 py-2 text-xs text-white"
                >
                  <option value="youtube">فيديو يوتيوب (Reel / Full)</option>
                  <option value="image">صورة / نتيجة إحصائيات</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs text-slate-300">مقاس العرض</label>
                <select
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  className="w-full rounded-xl border border-white/15 bg-[#081310] px-3 py-2 text-xs text-white"
                >
                  <option value="9:16">طولي 9:16 (Reels / Shorts)</option>
                  <option value="16:9">عريض 16:9 (Podcast / Commercial)</option>
                  <option value="16:10">16:10 (صور وإحصائيات)</option>
                </select>
              </div>
            </div>

            {mediaType === 'youtube' ? (
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    رابط فيديو اليوتيوب (Watch / Shorts / ID) *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={youtubeInput}
                    onChange={(e) => handleYoutubeInputChange(e.target.value)}
                    placeholder="https://youtube.com/shorts/... أو ID"
                    className="w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                  {previewYt && (
                    <p className="mt-1 text-[11px] text-tealAccent">
                      تم استخراج ID تلقائياً: <code>{previewYt}</code>
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    صورة غلاف مخصصة Thumbnail (اختياري — يُستخدم غلاف يوتيوب افتراضياً)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      dir="ltr"
                      value={customThumbUrl}
                      onChange={(e) => setCustomThumbUrl(e.target.value)}
                      placeholder="رابط الصورة أو ارفعها"
                      className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-tealAccent/40 bg-tealAccent/10 px-3 py-2 text-xs font-bold text-tealAccent">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>رفع</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleUploadThumbOrImage('thumb', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  رابط الصورة أو رفعها *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    dir="ltr"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... أو ارفع صورة من جهازك"
                    className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-tealAccent/40 bg-tealAccent/10 px-3.5 py-2 text-xs font-bold text-tealAccent">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    <span>رفع صورة</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadThumbOrImage('image', e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                placeholder="عنوان العمل (عربي)"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                dir="ltr"
                placeholder="Title (English)"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="عنوان المجموعة (مثال: الحلقة الكاملة)"
                value={groupLabelAr}
                onChange={(e) => setGroupLabelAr(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                placeholder="دورك (مثال: تصوير · مونتاج)"
                value={roleTagsAr}
                onChange={(e) => setRoleTagsAr(e.target.value)}
                className="rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-slate-200">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#20d8bd]"
                />
                <span>تمييز هذا العمل في قسم &quot;مختارات سريعة&quot; بالصفحة الرئيسية</span>
              </label>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-full bg-tealAccent px-6 py-2.5 text-xs font-extrabold text-obsidian"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>{editingId ? 'حفظ التعديلات' : 'إضافة العمل'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Media Management Toolbar + Reordering Area */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-white">
              إدارة وترتيب الأعمال ({filteredItems.length})
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              اسحب أي عمل من علامة <span className="text-tealAccent font-bold">⋮⋮</span> وأفلته في مكانه الجديد داخل نفس القسم والمجلد، أو استخدم الأسهم.
            </p>
          </div>

          {/* 3 View Mode Switcher */}
          <div
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-black/40 p-1"
            role="group"
            aria-label="طريقة العرض"
          >
            <button
              type="button"
              onClick={() => handleViewModeChange('grid')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                viewMode === 'grid'
                  ? 'bg-tealAccent text-obsidian'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>كروت</span>
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('list')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                viewMode === 'list'
                  ? 'bg-tealAccent text-obsidian'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <List className="h-3.5 w-3.5" />
              <span>قائمة</span>
            </button>
            <button
              type="button"
              onClick={() => handleViewModeChange('grouped')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition',
                viewMode === 'grouped'
                  ? 'bg-tealAccent text-obsidian'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              )}
            >
              <FolderTree className="h-3.5 w-3.5" />
              <span>بالمجلدات</span>
            </button>
          </div>
        </div>

        {/* Filters Row: Section + Folder + Search */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <select
              aria-label="تصفية حسب القسم"
              value={filterSection}
              onChange={(e) => {
                setFilterSection(e.target.value);
                setFilterFolder('all');
              }}
              className="w-full rounded-xl border border-white/15 bg-[#081310] px-3 py-2.5 text-xs text-white focus:border-tealAccent focus:outline-none"
            >
              <option value="all">كل الأقسام ({mediaItems.length})</option>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title_ar}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <select
              aria-label="تصفية حسب المجلد"
              value={filterFolder}
              onChange={(e) => setFilterFolder(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-[#081310] px-3 py-2.5 text-xs text-white focus:border-tealAccent focus:outline-none"
            >
              <option value="all">كل المجلدات</option>
              <option value="__direct__">بدون مجلد (مباشر في القسم)</option>
              {availableFilterFolders.map((f) => (
                <option key={f.id} value={f.id}>
                  {filterSection === 'all'
                    ? `${sectionMap.get(f.section_id)?.title_ar || f.section_id} — ${f.title_ar}`
                    : f.title_ar}
                </option>
              ))}
            </select>
          </div>

          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالعنوان أو ID اليوتيوب..."
              className="w-full rounded-xl border border-white/15 bg-black/40 py-2.5 ps-9 pe-8 text-xs text-white placeholder:text-slate-500 focus:border-tealAccent focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* View 1: Grid View */}
        {viewMode === 'grid' && filteredItems.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => renderMediaCard(item))}
          </div>
        )}

        {/* View 2: Compact List View */}
        {viewMode === 'list' && filteredItems.length > 0 && (
          <div className="space-y-2.5">
            {filteredItems.map((item) => {
              const sec = sectionMap.get(item.section_id);
              const fol = item.folder_id ? folderMap.get(item.folder_id) : undefined;
              const thumb =
                item.custom_thumb_url ||
                item.image_url ||
                (item.youtube_id ? getYouTubeThumbUrl(item.youtube_id) : null);
              const { position, total } = getSiblingPosition(item);
              const isDragging = draggedId === item.id;
              const isDragOver = dragOverId === item.id;

              return (
                <div
                  key={item.id}
                  {...getDragProps(item)}
                  className={cn(
                    'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/35 p-3 transition',
                    isDragging && 'opacity-45 scale-[0.99]',
                    isDragOver &&
                      'border-tealAccent ring-2 ring-tealAccent/70 bg-tealAccent/5'
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="inline-flex shrink-0 cursor-grab items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-[10px] font-bold text-slate-300 active:cursor-grabbing"
                      title="اسحب للترتيب"
                    >
                      <GripVertical className="h-4 w-4 text-tealAccent" />
                      <span>
                        {position}/{total}
                      </span>
                    </span>

                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt=""
                        className="h-14 w-24 shrink-0 rounded-lg bg-black object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg bg-white/5 text-[10px] text-slate-400">
                        {item.media_type}
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded bg-tealAccent/15 px-1.5 py-0.5 font-bold text-tealAccent">
                          {sec?.title_ar || item.section_id}
                        </span>
                        {fol && (
                          <span className="rounded bg-white/10 px-1.5 py-0.5 text-slate-300">
                            {fol.title_ar}
                          </span>
                        )}
                        <span className="rounded border border-white/15 px-1.5 py-0.5 text-slate-400">
                          {item.aspect_ratio}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-white">
                        {item.title_ar || item.youtube_id || 'بدون عنوان'}
                      </p>
                      {item.role_tags_ar && (
                        <p className="truncate text-[11px] text-slate-400">
                          {item.role_tags_ar}
                        </p>
                      )}
                    </div>
                  </div>

                  {renderItemActions(item)}
                </div>
              );
            })}
          </div>
        )}

        {/* View 3: Grouped by Folder View */}
        {viewMode === 'grouped' && groupedSections.length > 0 && (
          <div className="space-y-6">
            {groupedSections.map((group) => (
              <div
                key={group.key}
                className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-tealAccent/15 px-2.5 py-1 text-xs font-extrabold text-tealAccent">
                      {group.section?.title_ar || group.items[0]?.section_id}
                    </span>
                    <span className="text-slate-500">←</span>
                    <span className="text-sm font-extrabold text-white">
                      {group.folder ? group.folder.title_ar : 'مباشر في القسم (بدون مجلد)'}
                    </span>
                  </div>
                  <span className="rounded-full border border-white/15 bg-black/40 px-3 py-0.5 text-[11px] font-bold text-slate-300">
                    {group.items.length}{' '}
                    {group.items.length === 1 ? 'عنصر' : 'عناصر'}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item) => renderMediaCard(item))}
                </div>
              </div>
            ))}
          </div>
        )}

        {filteredItems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 bg-black/25 p-10 text-center text-xs text-slate-400">
            لا توجد أعمال مطابقة للفلتر أو البحث الحالي.
          </div>
        )}
      </div>
    </div>
  );
}
