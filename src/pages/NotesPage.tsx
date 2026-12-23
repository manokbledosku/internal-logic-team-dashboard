import React, { useState } from 'react';
import {
  FileText,
  Plus,
  Search,
  Star,
  Trash2,
  Edit3,
  Calendar,
  Tag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NoteCategory, Note } from '../types';

const CATEGORIES: NoteCategory[] = [
  'Strategy',
  'SOP',
  'Research',
  'Customer',
  'Technical',
  'Idea',
  'Meeting Notes',
];

export const NotesPage: React.FC = () => {
  const { notes, currentUser, openQuickAdd, updateNote, deleteNote } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    notes[0]?.id || null
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const filteredNotes = notes.filter((n) => {
    if (activeCategory !== 'all' && n.category !== activeCategory) return false;
    if (
      searchQuery &&
      !n.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !n.content.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selectedNote = notes.find((n) => n.id === selectedNoteId) || filteredNotes[0];

  const handleSelectNote = (note: Note) => {
    setSelectedNoteId(note.id);
    setIsEditing(false);
  };

  const startEdit = (note: Note) => {
    setSelectedNoteId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedNote) return;
    await updateNote(selectedNote.id, {
      title: editTitle.trim() || selectedNote.title,
      content: editContent.trim(),
    });
    setIsEditing(false);
  };

  return (
    <div className="space-y-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Business Notes & SOP Knowledge Base
          </h1>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Dokumentasi SOP, ide strategi, riset pasar, dan standar operasional tim.
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('note')}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-md text-xs font-medium transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
          New Note
        </button>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes & SOP by keyword..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg text-neutral-900 dark:text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800/80 rounded-lg overflow-x-auto">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeCategory === 'all'
                ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-white dark:bg-neutral-700 text-neutral-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Split View: List on left, Reader/Editor on right */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-h-[550px]">
        {/* Left Column: Notes List */}
        <div className="bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-2 space-y-1.5 overflow-y-auto max-h-[600px]">
          {filteredNotes.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-400">
              Tidak ada catatan yang cocok.
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = selectedNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => handleSelectNote(note)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors text-xs ${
                    isSelected
                      ? 'bg-neutral-100 dark:bg-neutral-800 border-l-2 border-neutral-900 dark:border-white font-medium'
                      : 'hover:bg-neutral-50 dark:hover:bg-neutral-800/50 text-neutral-600 dark:text-neutral-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="font-semibold text-neutral-900 dark:text-white truncate">
                      {note.title}
                    </span>
                    {note.isFavorite && (
                      <Star className="w-3 h-3 text-amber-500 fill-current shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-500 line-clamp-2 leading-relaxed">
                    {note.content}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-neutral-400 font-mono mt-2">
                    <span className="uppercase">{note.category}</span>
                    <span>·</span>
                    <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Note Reader / Markdown Editor */}
        <div className="md:col-span-2 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 p-6 flex flex-col justify-between">
          {selectedNote ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800 gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-400 uppercase font-mono mb-1">
                    <span>{selectedNote.category}</span>
                    <span>·</span>
                    <span>Last updated: {new Date(selectedNote.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-white">
                    {selectedNote.title}
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => startEdit(selectedNote)}
                    className="p-1.5 rounded text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    title="Edit Note"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() =>
                      updateNote(selectedNote.id, {
                        isFavorite: !selectedNote.isFavorite,
                      })
                    }
                    className={`p-1.5 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800 ${
                      selectedNote.isFavorite ? 'text-amber-500' : 'text-neutral-400'
                    }`}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    onClick={() => deleteNote(selectedNote.id)}
                    className="p-1.5 rounded text-neutral-400 hover:text-rose-500"
                    title="Delete Note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full text-base font-bold p-2 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white"
                  />
                  <textarea
                    rows={12}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full text-xs font-mono p-3 rounded border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleSaveEdit}
                      className="px-4 py-1.5 text-xs font-medium rounded bg-neutral-900 dark:bg-white text-white dark:text-neutral-900"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-1.5 text-xs text-neutral-500"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-xs text-neutral-800 dark:text-neutral-200 leading-relaxed whitespace-pre-line font-sans">
                  {selectedNote.content}
                </div>
              )}
            </div>
          ) : (
            <div className="py-24 text-center text-xs text-neutral-400">
              Pilih catatan di sisi kiri atau buat catatan baru.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
