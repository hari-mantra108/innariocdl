import React, { useState, useMemo, useEffect } from 'react';
import { FileUpload } from './components/FileUpload';
import { SongViewer } from './components/SongViewer';
import { TagEditor } from './components/TagEditor';
import { Song } from './types';
import { 
  Search, 
  Filter, 
  Music, 
  Tag as TagIcon,
  Trash2,
  Lock,
  ArrowRight,
  ShieldCheck,
  User,
  Settings,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LogOut
} from 'lucide-react';

// --- CONFIGURAZIONE PASSWORD E RUOLI ---
const ADMIN_PASSWORD = "admin123"; // Password per Admin
const USER_PASSWORD = "cantiamo";   // Password per User

type UserRole = 'admin' | 'user' | null;

const LoginScreen: React.FC<{ onLogin: (role: UserRole) => void }> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPassword = password.trim(); 

    if (cleanPassword === ADMIN_PASSWORD) {
      onLogin('admin');
    } else if (cleanPassword === USER_PASSWORD) {
      onLogin('user');
    } else {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center border border-slate-100">
        <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-8 h-8 text-indigo-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-2">SmartInnario</h1>
        <p className="text-slate-500 mb-8">Inserisci la password per accedere.</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              placeholder="Password..."
              className={`w-full px-4 py-3 bg-slate-50 border rounded-xl outline-none transition-all ${
                error 
                  ? 'border-red-300 focus:ring-2 focus:ring-red-200 bg-red-50 text-red-900' 
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100'
              }`}
              autoFocus
            />
          </div>
          
          {error && (
            <p className="text-red-500 text-sm font-medium animate-pulse">Password errata</p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 group"
          >
            Accedi <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
      <p className="mt-8 text-xs text-slate-400">© SmartInnario Web App</p>
    </div>
  );
};

interface TagItemProps {
  tag: string;
  index: number;
  mobile?: boolean;
  selectedTags: string[];
  userRole: UserRole;
  isReordering: boolean;
  totalTags: number;
  onToggleTag: (tag: string) => void;
  onMoveTag: (index: number, direction: 'up' | 'down') => void;
}

const TagItem: React.FC<TagItemProps> = ({ 
  tag, 
  index, 
  mobile = false, 
  selectedTags, 
  userRole, 
  isReordering, 
  totalTags, 
  onToggleTag, 
  onMoveTag 
}) => {
  const isSelected = selectedTags.includes(tag);
  
  return (
    <div className={`flex items-center gap-1 ${mobile ? 'shrink-0' : 'w-full'}`}>
      {isReordering && userRole === 'admin' && (
         <>
          {mobile ? (
             <button 
              onClick={(e) => { e.stopPropagation(); onMoveTag(index, 'up'); }} // 'up' acts as 'left'
              disabled={index === 0}
              className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30"
             >
               <ChevronLeft className="w-4 h-4" />
             </button>
          ) : (
            <div className="flex flex-col mr-1">
              <button onClick={(e) => { e.stopPropagation(); onMoveTag(index, 'up'); }} disabled={index === 0} className="text-slate-400 hover:text-indigo-600 disabled:opacity-30"><ChevronUp className="w-3 h-3" /></button>
              <button onClick={(e) => { e.stopPropagation(); onMoveTag(index, 'down'); }} disabled={index === totalTags - 1} className="text-slate-400 hover:text-indigo-600 disabled:opacity-30"><ChevronDown className="w-3 h-3" /></button>
            </div>
          )}
         </>
      )}
      
      <button
        onClick={() => onToggleTag(tag)}
        className={`
          ${mobile ? 'px-4 py-2 rounded-full border shadow-sm' : 'w-full px-3 py-2 rounded-md text-left'}
          text-sm transition-colors flex items-center justify-between group
          ${isSelected 
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-indigo-200' 
            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }
        `}
      >
        <span className="flex items-center gap-2 whitespace-nowrap">
          {!mobile && <TagIcon className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-slate-400'}`} />}
          {tag}
        </span>
        {!mobile && isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
      </button>

      {isReordering && userRole === 'admin' && mobile && (
           <button 
           onClick={(e) => { e.stopPropagation(); onMoveTag(index, 'down'); }} // 'down' acts as 'right'
           disabled={index === totalTags - 1}
           className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 mr-2"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
      )}
    </div>
  );
};

const App: React.FC = () => {
  // Auth State
  const [userRole, setUserRole] = useState<UserRole>(() => {
    return sessionStorage.getItem('smart_role') as UserRole || null;
  });

  const [songs, setSongs] = useState<Song[]>([]);
  const [viewingSongId, setViewingSongId] = useState<string | null>(null);
  const [taggingSong, setTaggingSong] = useState<Song | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  // Tag Ordering State
  const [tagOrder, setTagOrder] = useState<string[]>([]);
  const [isReordering, setIsReordering] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    const savedSongs = localStorage.getItem('smart_innario_songs');
    if (savedSongs) {
      try {
        setSongs(JSON.parse(savedSongs));
      } catch (e) {
        console.error("Failed to load songs", e);
      }
    }

    const savedTagOrder = localStorage.getItem('smart_innario_tag_order');
    if (savedTagOrder) {
      try {
        setTagOrder(JSON.parse(savedTagOrder));
      } catch (e) {
        console.error("Failed to load tag order", e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('smart_innario_songs', JSON.stringify(songs));
  }, [songs]);

  useEffect(() => {
    localStorage.setItem('smart_innario_tag_order', JSON.stringify(tagOrder));
  }, [tagOrder]);

  const handleLogin = (role: UserRole) => {
    if (role) {
      sessionStorage.setItem('smart_role', role);
      setUserRole(role);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('smart_role');
    setUserRole(null);
  };

  // Compute Tags with Order
  const sortedTags = useMemo(() => {
    const tagsSet = new Set<string>();
    songs.forEach(song => song.tags.forEach(t => tagsSet.add(t)));
    const uniqueTags = Array.from(tagsSet);

    // Filter out tags that might be in tagOrder but no longer exist in songs (optional cleanup)
    // For stability, we prioritize the order in tagOrder, then append new tags alphabetically
    const ordered = tagOrder.filter(t => uniqueTags.includes(t));
    const remaining = uniqueTags.filter(t => !ordered.includes(t)).sort();

    return [...ordered, ...remaining];
  }, [songs, tagOrder]);

  const filteredSongs = useMemo(() => {
    return songs
      .filter(song => {
        const matchesSearch = 
          song.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
          song.author.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesTags = 
          selectedTags.length === 0 || 
          selectedTags.every(t => song.tags.includes(t));

        return matchesSearch && matchesTags;
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [songs, searchQuery, selectedTags]);

  const handleAddSong = (newSong: Song) => {
    setSongs(prev => [newSong, ...prev]);
  };

  const handleUpdateSong = (updatedSong: Song) => {
    setSongs(prev => prev.map(s => s.id === updatedSong.id ? updatedSong : s));
  };

  const handleDeleteSong = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent opening PDF
    if (confirm("Sei sicuro di voler eliminare questa canzone?")) {
      setSongs(prev => prev.filter(s => s.id !== id));
      if (viewingSongId === id) setViewingSongId(null);
      if (taggingSong?.id === id) setTaggingSong(null);
    }
  };

  const toggleTag = (tag: string) => {
    if (isReordering) return; // Disable selection while reordering
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const moveTag = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...sortedTags];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;

    if (targetIndex >= 0 && targetIndex < newOrder.length) {
      const temp = newOrder[index];
      newOrder[index] = newOrder[targetIndex];
      newOrder[targetIndex] = temp;
      setTagOrder(newOrder);
    }
  };

  const openTagEditor = (e: React.MouseEvent, song: Song) => {
    e.stopPropagation(); // Prevent opening PDF
    setTaggingSong(song);
  };

  if (!userRole) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-64 bg-slate-50 border-r border-slate-200 flex-col h-screen sticky top-0 z-10">
        <div className="p-6 border-b border-slate-200 bg-white">
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Music className="text-indigo-600" /> SmartInnario
          </h1>
          <div className="mt-2 flex items-center gap-1.5 px-2 py-1 bg-slate-100 rounded-md w-fit">
            {userRole === 'admin' ? <ShieldCheck className="w-3 h-3 text-indigo-600" /> : <User className="w-3 h-3 text-slate-500" />}
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
              {userRole === 'admin' ? 'Admin Mode' : 'Lettore'}
            </span>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-y-auto custom-scroll">
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Filter className="w-3 h-3" /> Filtra per Tag
              </h3>
              {userRole === 'admin' && (
                <button 
                  onClick={() => setIsReordering(!isReordering)}
                  className={`p-1 rounded hover:bg-slate-200 transition-colors ${isReordering ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}
                  title="Riordina Tag"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            
            <div className="space-y-1">
              {sortedTags.length === 0 && (
                <p className="text-sm text-slate-400 italic px-2">Nessun tag disponibile</p>
              )}
              {sortedTags.map((tag, index) => (
                <TagItem 
                  key={tag} 
                  tag={tag} 
                  index={index} 
                  selectedTags={selectedTags}
                  userRole={userRole}
                  isReordering={isReordering}
                  totalTags={sortedTags.length}
                  onToggleTag={toggleTag}
                  onMoveTag={moveTag}
                />
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-200 bg-white">
           <div className="text-xs text-slate-400 text-center mb-2">
             {songs.length} Spartiti caricati
           </div>
           <button 
            onClick={handleLogout}
            className="w-full py-2 text-xs font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100 flex items-center justify-center gap-2"
           >
             <LogOut className="w-3 h-3" /> Esci
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-white">
        
        {/* Mobile Header */}
        <div className="flex flex-col border-b border-slate-200 shadow-sm z-20 bg-white md:px-6 md:py-4 p-4 gap-3">
           
           {/* Top Row Mobile: Title + Logout */}
           <div className="md:hidden flex items-center justify-between mb-1">
              <h1 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Music className="text-indigo-600 w-5 h-5" /> SmartInnario
              </h1>
              <button 
                onClick={handleLogout}
                className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 text-xs font-medium rounded-full hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-3 h-3" /> Esci
              </button>
           </div>

           {/* Search Bar */}
           <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Cerca canzone..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border-slate-200 focus:bg-white focus:border-indigo-500 border rounded-lg text-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {/* Mobile Horizontal Tag List (Hidden on Desktop) */}
          <div className="md:hidden mt-1">
             <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Filtri rapidi</span>
                {userRole === 'admin' && (
                  <button 
                    onClick={() => setIsReordering(!isReordering)}
                    className={`p-1 rounded hover:bg-slate-100 transition-colors ${isReordering ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                )}
             </div>
             
             {/* Horizontal Scroll Container */}
             <div className="flex overflow-x-auto gap-2 pb-2 custom-scroll touch-pan-x">
                {sortedTags.length === 0 && <span className="text-sm text-slate-400 italic">Nessun tag</span>}
                {sortedTags.map((tag, index) => (
                  <TagItem 
                    key={tag} 
                    tag={tag} 
                    index={index} 
                    mobile={true} 
                    selectedTags={selectedTags}
                    userRole={userRole}
                    isReordering={isReordering}
                    totalTags={sortedTags.length}
                    onToggleTag={toggleTag}
                    onMoveTag={moveTag}
                  />
                ))}
             </div>
          </div>
        </div>

        {/* Scrollable Song List */}
        <div className="flex-1 overflow-y-auto custom-scroll">
          
          {/* ONLY ADMIN CAN UPLOAD */}
          {userRole === 'admin' && (
            <div className="p-6 pb-0">
               <FileUpload onSongAdded={handleAddSong} />
            </div>
          )}

          <div className="p-6">
            {/* Header List */}
            {filteredSongs.length > 0 && (
               <div className="flex items-center px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-2">
                  <div className="flex-1">Titolo</div>
                  <div className="flex-1 hidden sm:block">Autore</div>
                  <div className="w-24 text-right">{userRole === 'admin' ? 'Azioni' : ''}</div>
               </div>
            )}

            {/* Songs List */}
            {filteredSongs.length === 0 ? (
              <div className="text-center py-20 opacity-50">
                <Music className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-lg text-slate-500">Nessuna canzone trovata</p>
                {userRole === 'admin' && <p className="text-sm text-slate-400">Carica i file PDF per iniziare</p>}
              </div>
            ) : (
              <div className="flex flex-col">
                {filteredSongs.map(song => (
                  <div 
                    key={song.id}
                    onClick={() => setViewingSongId(song.id)}
                    className="group flex items-center justify-between px-4 py-3 border-b border-slate-100 hover:bg-indigo-50/50 cursor-pointer transition-colors"
                  >
                    <div className="flex-1 pr-4">
                      <h3 className="font-bold text-slate-800 text-base group-hover:text-indigo-700 transition-colors">
                        {song.title}
                      </h3>
                      <p className="text-sm text-slate-500 sm:hidden mt-0.5">{song.author}</p>
                      
                      {/* Mobile Tags Preview */}
                      <div className="flex flex-wrap gap-1 mt-1 sm:hidden">
                        {song.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex-1 hidden sm:block">
                       <p className="text-sm text-slate-600 italic">{song.author}</p>
                       <div className="flex flex-wrap gap-1 mt-1">
                        {song.tags.map(tag => (
                          <span key={tag} className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="w-24 flex justify-end gap-1 items-center">
                      {/* ONLY ADMIN CAN EDIT TAGS OR DELETE */}
                      {userRole === 'admin' && (
                        <>
                          <button 
                            onClick={(e) => openTagEditor(e, song)}
                            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors"
                            title="Gestisci Tag"
                          >
                            <TagIcon className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={(e) => handleDeleteSong(e, song.id)}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Elimina"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Full Screen PDF Viewer */}
      {viewingSongId && (
        <SongViewer 
          songs={filteredSongs}
          initialSongId={viewingSongId}
          onClose={() => setViewingSongId(null)} 
        />
      )}

      {/* Tag Editor Modal */}
      {taggingSong && (
        <TagEditor
          song={taggingSong}
          onClose={() => setTaggingSong(null)}
          onUpdate={handleUpdateSong}
        />
      )}
    </div>
  );
};

export default App;