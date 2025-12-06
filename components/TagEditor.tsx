import React, { useState } from 'react';
import { X, Save, Tag, Plus } from 'lucide-react';
import { Song } from '../types';

interface TagEditorProps {
  song: Song;
  onClose: () => void;
  onUpdate: (updatedSong: Song) => void;
}

export const TagEditor: React.FC<TagEditorProps> = ({ song, onClose, onUpdate }) => {
  const [editedSong, setEditedSong] = useState<Song>(song);
  const [newTag, setNewTag] = useState('');

  const handleSave = () => {
    onUpdate(editedSong);
    onClose();
  };

  const addTag = () => {
    if (newTag.trim() && !editedSong.tags.includes(newTag.trim())) {
      setEditedSong(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setEditedSong(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tagToRemove)
    }));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-slate-800">Gestione Tag</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <h4 className="font-semibold text-slate-800">{song.title}</h4>
            <p className="text-sm text-slate-500">{song.author}</p>
          </div>

          <div className="space-y-4">
            {/* Input Tag */}
            <div className="flex gap-2">
              <input 
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTag()}
                placeholder="Nuovo tag..."
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                autoFocus
              />
              <button 
                onClick={addTag} 
                className="p-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 rounded-lg transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {/* Tag List */}
            <div className="flex flex-wrap gap-2 min-h-[60px] p-3 bg-slate-50 rounded-lg border border-slate-100">
              {editedSong.tags.length === 0 && (
                <span className="text-sm text-slate-400 italic w-full text-center py-2">Nessun tag assegnato</span>
              )}
              {editedSong.tags.map(tag => (
                <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-white text-indigo-700 rounded-md text-sm border border-indigo-100 shadow-sm animate-in zoom-in duration-100">
                  {tag}
                  <button onClick={() => removeTag(tag)} className="hover:text-red-500 ml-1 rounded-full p-0.5 hover:bg-red-50">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <button 
              onClick={handleSave}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-md shadow-indigo-200 transition-all flex items-center justify-center gap-2 mt-4"
            >
              <Save className="w-4 h-4" /> Salva Tag
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};