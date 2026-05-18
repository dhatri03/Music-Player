

/**
 * Storage Manager for Persistence (IndexedDB)
 */
const StorageManager = {
    dbName: 'YourTonesDB',
    dbVersion: 1,
    db: null,

    init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);

            request.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('uploaded_songs')) {
                    db.createObjectStore('uploaded_songs', { keyPath: 'id' });
                }
            };

            request.onsuccess = (e) => {
                this.db = e.target.result;
                resolve();
            };

            request.onerror = (e) => reject(e.target.error);
        });
    },
    async ensureReady() {
        if (this.db) return;
        return this.init();
    },

    async saveSong(songData, file) {
        await this.ensureReady();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['uploaded_songs'], 'readwrite');
            const store = transaction.objectStore('uploaded_songs');
            
            const entry = { ...songData, file };
            delete entry.url;

            const request = store.put(entry);
            request.onsuccess = () => resolve();
            request.onerror = (e) => reject(e.target.error);
        });
    },

    async getAllSongs() {
        await this.ensureReady();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['uploaded_songs'], 'readonly');
            const store = transaction.objectStore('uploaded_songs');
            const request = store.getAll();

            request.onsuccess = () => {
                const results = request.result.map(song => {
                    song.url = URL.createObjectURL(song.file);
                    if (song.coverBlob) {
                        song.cover = URL.createObjectURL(song.coverBlob);
                    }
                    return song;
                });
                resolve(results);
            };

            request.onerror = (e) => reject(e.target.error);
        });
    },
    async deleteSong(id) {
        await this.ensureReady();
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['uploaded_songs'], 'readwrite');
            const store = transaction.objectStore('uploaded_songs');
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = (e) => reject(e.target.error);
        });
    }
};

// Localization Data
const i18n = {
    en: {
        menu: "Menu", home: "Home", explore: "Explore", library: "Library",
        your_library: "Your Library", favorites: "Favorites", recent: "Recently Played", playlists: "Playlists",
        settings: "Settings", search_placeholder: "Search songs, artists, albums...",
        hero_tagline: "Your Music, Your Rhythm, Your Tones.", settings_title: "Settings",
        display_appearance: "Display & Appearance", theme: "Theme", theme_mode: "Dark Mode",
        language: "Language", media_quality: "Media Quality", audio_quality: "Audio Quality",
        download_quality: "Download Quality", notifications: "Notifications",
        push_notifications: "Push Notifications", notification_history: "Notification History",
        view_history: "View History", content_display: "Content & Display",
        show_lyrics: "Show Lyrics", explicit_content: "Explicit Content",
        upload: "Upload Song", upload_title: "Upload Songs from Device",
        upload_desc: "Drag & drop or click to browse",
        create_playlist: "Create Playlist", create_library: "New Library",
        recent_searches: "Recent Searches", clear_all: "Clear All",
        recently_uploaded: "Recently Uploaded"
    },
    te: {
        menu: "మెనూ", home: "హోమ్", explore: "ఎక్స్‌ప్లోర్", library: "లైబ్రరీ",
        your_library: "మీ లైబ్రరీ", favorites: "ఇష్టమైనవి", recent: "ఇటీవల ప్లే చేసినవి", playlists: "ప్లేలిస్టులు",
        settings: "సెట్టింగులు", search_placeholder: "పాటలు, కళాకారులు, ఆల్బమ్‌లు వెతకండి...",
        hero_tagline: "మీ సంగీతం, మీ లయ, మీ టోన్స్.", settings_title: "సెట్టింగులు",
        display_appearance: "ప్రదర్శన & రూపం", theme: "థీమ్", theme_mode: "డార్క్ మోడ్",
        language: "భాష", media_quality: "మీడియా నాణ్యత", audio_quality: "ఆడియో నాణ్యత",
        download_quality: "డౌన్‌లోడ్ నాణ్యత", notifications: "నోటిఫికేషన్లు",
        push_notifications: "పుష్ నోటిఫికేషన్లు", notification_history: "నోటిఫికేషన్ చరిత్ర",
        view_history: "చరిత్రను చూడండి", content_display: "కంటెంట్ & ప్రదర్శన",
        show_lyrics: "లిరిక్స్ చూపించు", explicit_content: "అసభ్యకరమైన కంటెంట్",
        upload: "పాటను అప్‌లోడ్ చేయండి", upload_title: "పరికరం నుండి పాటలను అప్‌లోడ్ చేయండి",
        upload_desc: "లాగండి & వదలండి లేదా బ్రౌజ్ చేయడానికి క్లిక్ చేయండి",
        create_playlist: "ప్లేలిస్ట్‌ని సృష్టించండి", create_library: "కొత్త లైబ్రరీ",
        recent_searches: "ఇటీవలి శోధనలు", clear_all: "అన్నీ తొలగించు",
        recently_uploaded: "ఇటీవల అప్‌లోడ్ చేసినవి"
    },
    hi: {
        menu: "मेनू", home: "होम", explore: "एक्सप्लोर", library: "लाइब्रेरी",
        your_library: "आपकी लाइब्रेरी", favorites: "पसंदीदा", recent: "हाल ही में बजाया गया", playlists: "प्लेलिस्ट",
        settings: "सेटिंग्स", search_placeholder: "गाने, कलाकार, एल्बम खोजें...",
        hero_tagline: "आपका संगीत, आपकी लय, आपके टोन्स।", settings_title: "सेटिंग्स",
        display_appearance: "प्रदर्शन और उपस्थिति", theme: "थीम", theme_mode: "डार्क मोड",
        language: "भाषा", media_quality: "मीडिया गुणवत्ता", audio_quality: "ऑडियो गुणवत्ता",
        download_quality: "डाउनलोड गुणवत्ता", notifications: "नोटिफिकेशन",
        push_notifications: "पुश नोटिफिकेशन", notification_history: "नोटिफिकेशन इतिहास",
        view_history: "इतिहास देखें", content_display: "सामग्री और प्रदर्शन",
        show_lyrics: "लिरिक्स दिखाएं", explicit_content: "अश्लील सामग्री",
        upload: "गाना अपलोड करें", upload_title: "डिवाइस से गाने अपलोड करें",
        upload_desc: "ड्रैग एंड ड्रॉप करें या ब्राउज़ करने के लिए क्लिक करें",
        create_playlist: "प्लेलिस्ट बनाएं", create_library: "नई लाइब्रेरी",
        recent_searches: "हाल ही में की गई खोजें", clear_all: "सभी साफ़ करें",
        recently_uploaded: "हाल ही में अपलोड किया गया"
    }
};

// Application State
const state = {
    allSongs: songs,
    currentSongs: [...songs],
    queue: [...songs],
    currentSongIndex: 0,
    isPlaying: false,
    isShuffle: false,
    repeatMode: 'none',
    favorites: JSON.parse(localStorage.getItem('yourtones_favorites')) || [],
    history: JSON.parse(localStorage.getItem('yourtones_history')) || [],
    currentTheme: localStorage.getItem('yourtones_theme') || 'dark',
    currentLanguage: localStorage.getItem('yourtones_lang') || 'en',
    playlists: JSON.parse(localStorage.getItem('yourtones_playlists')) || [
        { id: 'pl1', title: 'Late Night Chill', songs: [1, 6, 8] },
        { id: 'pl2', title: 'Energy Boost', songs: [3, 5, 9] }
    ],
    following: JSON.parse(localStorage.getItem('yourtones_following')) || [],
    searchHistory: JSON.parse(localStorage.getItem('yourtones_search_history')) || [],
    uploadedSongs: [],
    isSeeking: false
};

// DOM Elements
let elements = {};

function populateElements() {
    elements = {
        songGrid: document.getElementById('quick-picks'),
        playerTitle: document.getElementById('player-title'),
        playerArtist: document.getElementById('player-artist'),
        playerCover: document.getElementById('player-cover'),
        playerLike: document.getElementById('player-like'),
        btnPlayPause: document.getElementById('btn-play-pause'),
        btnPrev: document.getElementById('btn-prev'),
        btnNext: document.getElementById('btn-next'),
        btnShuffle: document.getElementById('btn-shuffle'),
        btnRepeat: document.getElementById('btn-repeat'),
        seekBar: document.getElementById('seek-bar'),
        seekProgress: document.getElementById('seek-progress'),
        currentTime: document.getElementById('current-time'),
        totalDuration: document.getElementById('total-duration'),
        volumeBar: document.getElementById('volume-bar'),
        volumeIcon: document.getElementById('volume-icon'),
        themeToggle: document.getElementById('theme-toggle'),
        languageSelect: document.getElementById('language-select'),
        searchInput: document.getElementById('search-input'),
        navLinks: document.querySelectorAll('.nav-link'),
        artistGrid: document.getElementById('top-artists'),
        queueList: document.getElementById('queue-list'),
        rightPanel: document.querySelector('.right-panel'),
        btnQueue: document.getElementById('btn-queue'),
        btnClosePanel: document.querySelector('.btn-close-panel'),
        userProfile: document.querySelector('.user-profile'),
        uploadTrigger: document.getElementById('btn-upload-trigger'),
        uploadInput: document.getElementById('song-upload-input'),
        btnCreatePlaylist: document.getElementById('btn-create-playlist'),
        btnCreateLibrary: document.getElementById('btn-create-library'),
        likedSongsGrid: document.getElementById('liked-songs-grid'),
        views: {
            home: document.querySelector('.home-view'),
            settings: document.querySelector('.settings-view'),
            library: document.querySelector('.library-view')
        },
        libraryGrid: document.getElementById('library-grid'),
        playerBar: document.querySelector('.player-bar'),
        btnClearSearch: document.getElementById('btn-clear-search'),
        searchHistoryDropdown: document.getElementById('search-history'),
        historyList: document.getElementById('history-list'),
        btnClearHistory: document.getElementById('btn-clear-history'),
        uploadedSongsGrid: document.getElementById('uploaded-songs-grid'),
        btnLyrics: document.getElementById('btn-lyrics'),
        lyricsContainer: document.getElementById('lyrics-container'),
        lyricsText: document.getElementById('lyrics-text'),
        panelTitle: document.getElementById('panel-title'),
        lyricsSongTitle: document.getElementById('lyrics-song-title'),
        lyricsSinger: document.getElementById('lyrics-singer'),
        lyricsCast: document.getElementById('lyrics-cast'),
        lyricsAlbum: document.getElementById('lyrics-album')
    };
}

const audio = new Audio();

async function init() {
    populateElements();
    try {
        await StorageManager.init();
        const storedSongs = await StorageManager.getAllSongs();
        
        state.uploadedSongs = storedSongs;
        state.allSongs = [...songs, ...storedSongs];
        state.queue = [...state.allSongs];
    } catch (err) {
        console.error("Failed to initialize storage:", err);
    }
    
    setupEventListeners();
    applyTheme(state.currentTheme);
    applyLanguage(state.currentLanguage);
    
    updateQueueUI();
    renderSearchHistory();
    
    // Always navigate to home to ensure content is rendered
    handleNavigation('home');

    if (window.lucide) window.lucide.createIcons();
}

/**
 * Localization Logic
 */
function applyLanguage(lang) {
    state.currentLanguage = lang;
    localStorage.setItem('yourtones_lang', lang);
    elements.languageSelect.value = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[lang][key]) {
            el.innerText = i18n[lang][key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (i18n[lang][key]) {
            el.placeholder = i18n[lang][key];
        }
    });
}

/**
 * Render Logic
 */
function renderSongs(songsToRender, title = "Quick Picks", targetContainer = elements.songGrid) {
    const sectionHeader = targetContainer.previousElementSibling;
    
    const wrapper = targetContainer.closest('.grid-carousel-wrapper');
    const displayElement = wrapper || targetContainer;

    if (songsToRender.length === 0) {
        if (sectionHeader) sectionHeader.style.display = 'none';
        displayElement.style.display = 'none';
        return;
    }
    
    if (sectionHeader) {
        sectionHeader.style.display = 'flex';
        if (sectionHeader.querySelector('h2')) {
            sectionHeader.querySelector('h2').innerText = title;
        }
    }
    displayElement.style.display = 'flex';
    targetContainer.style.display = 'flex';
    
    targetContainer.innerHTML = '';
    
    songsToRender.forEach(song => {
        const isLiked = state.favorites.includes(song.id);
        const card = document.createElement('div');
        card.className = 'song-card';
        card.innerHTML = `
            <div class="card-img-container">
                <img src="${song.cover}" alt="${song.title}">
                <div class="card-actions">
                    <button class="btn-card-action btn-card-like ${isLiked ? 'active' : ''}">
                        <i data-lucide="heart" ${isLiked ? 'fill="#7c4dff" color="#7c4dff"' : ''}></i>
                    </button>
                    <button class="btn-card-action btn-card-queue"><i data-lucide="plus"></i></button>
                    <button class="btn-card-action btn-card-playlist"><i data-lucide="list-plus"></i></button>
                    ${song.id.toString().startsWith('uploaded-') ? `<button class="btn-card-action btn-card-delete" title="Delete Upload"><i data-lucide="trash-2"></i></button>` : ''}
                </div>
                <div class="play-overlay"><i data-lucide="play" fill="white"></i></div>
            </div>
            <h4>${song.title}</h4>
            <p>${song.artist}</p>
            <p style="font-size: 0.8rem; opacity: 0.7; margin-top: 2px;">${song.album || 'Unknown Album'}</p>
        `;
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-card-action')) playSpecificSong(song);
        });
        card.querySelector('.btn-card-like').addEventListener('click', (e) => {
            e.stopPropagation(); 
            toggleLikeSpecific(song.id); 
            // Refresh the current view
            const activeView = document.querySelector('.nav-link.active')?.getAttribute('data-view') || 'home';
            handleNavigation(activeView);
        });
        card.querySelector('.btn-card-queue').addEventListener('click', (e) => {
            e.stopPropagation(); addToQueue(song);
        });
        card.querySelector('.btn-card-playlist').addEventListener('click', (e) => {
            e.stopPropagation(); showPlaylistPicker(song.id);
        });
        
        const deleteBtn = card.querySelector('.btn-card-delete');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', async (e) => {
                e.stopPropagation();
                if (confirm(`Are you sure you want to delete "${song.title}"?`)) {
                    await deleteUploadedSong(song.id);
                }
            });
        }

        targetContainer.appendChild(card);
    });
    if (window.lucide) window.lucide.createIcons();
}

function renderArtists() {
    const artists = [...new Set(state.allSongs.map(s => s.artist))];
    const sectionHeader = elements.artistGrid.previousElementSibling;
    
    if (artists.length === 0) {
        if (sectionHeader) sectionHeader.style.display = 'none';
        elements.artistGrid.style.display = 'none';
        return;
    }
    
    if (sectionHeader) sectionHeader.style.display = 'flex';
    elements.artistGrid.style.display = 'flex';
    
    elements.artistGrid.innerHTML = '';
    artists.slice(0, 5).forEach(artistName => {
        const artist = state.allSongs.find(s => s.artist === artistName);
        const isFollowing = state.following.includes(artistName);
        const card = document.createElement('div');
        card.className = 'artist-card';
        card.innerHTML = `
            <img src="${artist.cover}" alt="${artistName}">
            <h4>${artistName}</h4>
            <button class="btn-follow ${isFollowing ? 'active' : ''}">${isFollowing ? 'Following' : 'Follow'}</button>
        `;
        card.querySelector('.btn-follow').addEventListener('click', () => { toggleFollow(artistName); renderArtists(); });
        elements.artistGrid.appendChild(card);
    });
}

function toggleFollow(artistName) {
    if (state.following.includes(artistName)) state.following = state.following.filter(a => a !== artistName);
    else state.following.push(artistName);
    localStorage.setItem('yourtones_following', JSON.stringify(state.following));
}

function updateQueueUI() {
    elements.queueList.innerHTML = '';
    if (state.queue.length <= state.currentSongIndex + 1) {
        elements.queueList.innerHTML = '<p class="empty-msg">Queue is empty.</p>';
        return;
    }
    state.queue.slice(state.currentSongIndex + 1).forEach((song, i) => {
        const actualIndex = state.currentSongIndex + 1 + i;
        const item = document.createElement('div');
        item.className = 'queue-item';
        item.innerHTML = `
            <img src="${song.cover}" alt="${song.title}">
            <div class="queue-details"><h4>${song.title}</h4><p>${song.artist}</p></div>
            <button class="btn-remove-queue"><i data-lucide="trash-2"></i></button>
        `;
        item.querySelector('.btn-remove-queue').addEventListener('click', () => { state.queue.splice(actualIndex, 1); updateQueueUI(); });
        elements.queueList.appendChild(item);
    });
    if (window.lucide) window.lucide.createIcons();
}

/**
 * Search & History Logic
 */
function handleSearch(query) {
    if (!query) {
        elements.btnClearSearch.classList.add('hidden');
        renderSongs(state.allSongs, "Quick Picks");
        return;
    }

    elements.btnClearSearch.classList.remove('hidden');
    const filtered = state.allSongs.filter(song => 
        song.title.toLowerCase().includes(query.toLowerCase()) || 
        song.artist.toLowerCase().includes(query.toLowerCase()) ||
        song.album.toLowerCase().includes(query.toLowerCase())
    );
    renderSongs(filtered, `Search results for "${query}"`);
}

function addToSearchHistory(query) {
    if (!query || query.trim() === '') return;
    const cleanQuery = query.trim();
    
    // Remove if already exists (to bring to top)
    state.searchHistory = state.searchHistory.filter(h => h !== cleanQuery);
    
    // Add to front
    state.searchHistory.unshift(cleanQuery);
    
    // Keep only last 5
    state.searchHistory = state.searchHistory.slice(0, 5);
    
    localStorage.setItem('yourtones_search_history', JSON.stringify(state.searchHistory));
    renderSearchHistory();
}

function renderSearchHistory() {
    if (state.searchHistory.length === 0) {
        elements.searchHistoryDropdown.classList.add('hidden');
        return;
    }

    elements.historyList.innerHTML = '';
    state.searchHistory.forEach(query => {
        const item = document.createElement('li');
        item.className = 'history-item';
        item.innerHTML = `
            <div class="history-item-content">
                <i data-lucide="clock"></i>
                <span>${query}</span>
            </div>
            <button class="btn-remove-history"><i data-lucide="x"></i></button>
        `;
        
        item.addEventListener('click', (e) => {
            if (e.target.closest('.btn-remove-history')) {
                e.stopPropagation();
                removeFromSearchHistory(query);
            } else {
                elements.searchInput.value = query;
                handleSearch(query);
                elements.searchHistoryDropdown.classList.add('hidden');
            }
        });
        
        elements.historyList.appendChild(item);
    });
    
    if (window.lucide) window.lucide.createIcons();
}

function removeFromSearchHistory(query) {
    state.searchHistory = state.searchHistory.filter(h => h !== query);
    localStorage.setItem('yourtones_search_history', JSON.stringify(state.searchHistory));
    renderSearchHistory();
}

function clearSearchHistory() {
    state.searchHistory = [];
    localStorage.setItem('yourtones_search_history', JSON.stringify(state.searchHistory));
    renderSearchHistory();
}

/**
 * Like & Favorites Logic
 */
function toggleLikeSpecific(songId) {
    if (state.favorites.includes(songId)) {
        state.favorites = state.favorites.filter(id => id !== songId);
    } else {
        state.favorites.push(songId);
    }
    localStorage.setItem('yourtones_favorites', JSON.stringify(state.favorites));
    
    // Update player bar like button if this is the current song
    const currentSong = state.queue[state.currentSongIndex];
    if (currentSong && currentSong.id === songId) {
        elements.playerLike.classList.toggle('active', state.favorites.includes(songId));
    }
}

function addToQueue(song) {
    if (!state.queue.find(s => s.id === song.id)) {
        state.queue.push(song);
        updateQueueUI();
        alert(`"${song.title}" added to queue.`);
    } else {
        alert(`"${song.title}" is already in the queue.`);
    }
}

function showPlaylistPicker(songId) {
    const playlistName = prompt("Add to which playlist? (Late Night Chill, Energy Boost)");
    if (playlistName) {
        const playlist = state.playlists.find(p => p.title.toLowerCase() === playlistName.toLowerCase());
        if (playlist) {
            if (!playlist.songs.includes(songId)) {
                playlist.songs.push(songId);
                localStorage.setItem('yourtones_playlists', JSON.stringify(state.playlists));
                alert(`Added to ${playlist.title}!`);
            } else {
                alert("Song already in playlist.");
            }
        } else {
            alert("Playlist not found.");
        }
    }
}



/**
 * Lyrics Logic
 */
function toggleLyrics() {
    const currentSong = state.queue[state.currentSongIndex];
    if (!currentSong) return;

    const isLyricsVisible = !elements.lyricsContainer.classList.contains('hidden');
    const isPanelHidden = elements.rightPanel.classList.contains('hidden');

    if (isPanelHidden || !isLyricsVisible) {
        // Show lyrics
        elements.rightPanel.classList.remove('hidden');
        elements.lyricsContainer.classList.remove('hidden');
        elements.queueList.classList.add('hidden');
        elements.panelTitle.innerText = "Lyrics";
        updateLyricsUI(currentSong);
    } else {
        // Hide panel
        elements.rightPanel.classList.add('hidden');
    }
}

function updateLyricsUI(song) {
    elements.lyricsSongTitle.innerText = song.title;
    elements.lyricsSinger.innerText = song.artist;
    elements.lyricsCast.innerText = song.cast || "Not specified";
    elements.lyricsAlbum.innerText = song.album || "Unknown Album";

    if (!song.lyrics) {
        elements.lyricsText.innerHTML = '<p class="no-lyrics">Lyrics not available for this song.</p>';
        return;
    }

    // Format lyrics (highlighting chorus etc.)
    const formattedLyrics = song.lyrics
        .replace(/\(Chorus\)/gi, '<span class="chorus">(Chorus)</span>')
        .replace(/\n/g, '<br>');
    
    elements.lyricsText.innerHTML = formattedLyrics;
}

/**
 * Upload Logic
 */
function getMetadata(file) {
    return new Promise((resolve) => {
        if (!window.jsmediatags) {
            resolve({ title: null, artist: null, album: null, coverBlob: null });
            return;
        }

        let isResolved = false;
        
        // Timeout to prevent hanging
        const timeout = setTimeout(() => {
            if (!isResolved) {
                isResolved = true;
                resolve({ title: null, artist: null, album: null, coverBlob: null });
            }
        }, 15000);

        window.jsmediatags.read(file, {
            onsuccess: function(tag) {
                if (isResolved) return;
                isResolved = true;
                clearTimeout(timeout);
                
                const tags = tag.tags;
                let coverBlob = null;
                
                if (tags.picture) {
                    const { data, format } = tags.picture;
                    const byteArray = new Uint8Array(data);
                    coverBlob = new Blob([byteArray], { type: format });
                }

                let extractedLyrics = "";
                if (tags.lyrics) {
                    extractedLyrics = typeof tags.lyrics === 'string' ? tags.lyrics : tags.lyrics.lyrics;
                } else if (tags.USLT) {
                    extractedLyrics = tags.USLT.text || "";
                }

                resolve({
                    title: tags.title || null,
                    artist: tags.artist || null,
                    album: tags.album || null,
                    coverBlob: coverBlob,
                    lyrics: extractedLyrics || null
                });
            },
            onerror: function() {
                if (isResolved) return;
                isResolved = true;
                clearTimeout(timeout);
                resolve({ title: null, artist: null, album: null, coverBlob: null });
            }
        });
    });
}

async function handleFileUpload(e) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Ensure database is ready
    await StorageManager.ensureReady();

    for (const file of Array.from(files)) {
        if (!file.type.startsWith('audio/')) continue;

        try {
            const songUrl = URL.createObjectURL(file);
            const fileName = file.name.replace(/\.[^/.]+$/, "");
            const parts = fileName.split('-').map(s => s.trim());
            
            // Extract embedded metadata if available
            const meta = await getMetadata(file);
            
            const newSong = {
                id: 'uploaded-' + Date.now() + Math.random(),
                title: meta.title || parts[1] || parts[0],
                artist: meta.artist || (parts[1] ? parts[0] : "Local Artist"),
                album: meta.album || "Uploaded Files",
                url: songUrl,
                cover: meta.coverBlob ? URL.createObjectURL(meta.coverBlob) : "assets/logo.png",
                coverBlob: meta.coverBlob,
                duration: 0,
                genre: "Various",
                lyrics: meta.lyrics || "Lyrics not embedded in the file.",
                cast: "Not specified"
            };

            // Save to IndexedDB for persistence
            await StorageManager.saveSong(newSong, file);
            state.uploadedSongs.push(newSong);
            state.allSongs.push(newSong);
        } catch (err) {
            console.error("Error processing file:", file.name, err);
        }
    }

    const activeView = document.querySelector('.nav-link.active')?.getAttribute('data-view') || 'home';
    handleNavigation(activeView);
    
    if (activeView === 'home') {
        renderSongs(state.uploadedSongs, "Recently Uploaded", elements.uploadedSongsGrid);
    }

    alert(`${files.length} songs uploaded successfully!`);
}

async function deleteUploadedSong(songId) {
    try {
        await StorageManager.deleteSong(songId);
        
        // Remove from state
        state.uploadedSongs = state.uploadedSongs.filter(s => s.id !== songId);
        state.allSongs = state.allSongs.filter(s => s.id !== songId);
        state.queue = state.queue.filter(s => s.id !== songId);
        
        // Refresh UI
        const activeView = document.querySelector('.nav-link.active')?.getAttribute('data-view') || 'home';
        handleNavigation(activeView);
        updateQueueUI();
        
        // Stop playing if it was the current song
        const currentSong = state.currentSongs[state.currentSongIndex];
        if (currentSong && currentSong.id === songId) {
            audio.pause();
            elements.btnPlayPause.innerHTML = '<i data-lucide="play" fill="white"></i>';
            elements.playerTitle.innerText = "Select a song";
            elements.playerArtist.innerText = "Artist";
            elements.playerCover.src = "https://via.placeholder.com/60";
        }
        
    } catch (err) {
        console.error("Failed to delete song:", err);
        alert("Failed to delete song.");
    }
}

/**
 * Player Logic
 */
function loadSong(song) {
    if (!song) return;
    audio.src = song.url;
    elements.playerTitle.innerText = song.title;
    elements.playerArtist.innerText = song.artist;
    elements.playerCover.src = song.cover;
    elements.playerLike.classList.toggle('active', state.favorites.includes(song.id));
    elements.seekBar.value = 0;
    elements.seekProgress.style.width = '0%';
    elements.currentTime.innerText = '0:00';
    audio.addEventListener('loadedmetadata', () => elements.totalDuration.innerText = formatTime(audio.duration));
    
    // Update lyrics if panel is open
    if (!elements.rightPanel.classList.contains('hidden')) {
        updateLyricsUI(song);
    }
}

function playSong() {
    state.isPlaying = true;
    elements.playerBar.style.display = 'flex'; // Show player bar
    elements.btnPlayPause.innerHTML = '<i data-lucide="pause"></i>';
    audio.play();
    if (window.lucide) window.lucide.createIcons();
}

function pauseSong() {
    state.isPlaying = false;
    elements.btnPlayPause.innerHTML = '<i data-lucide="play"></i>';
    audio.pause();
    if (window.lucide) window.lucide.createIcons();
}

function nextSong() {
    state.currentSongIndex = (state.currentSongIndex + 1) % state.queue.length;
    loadSong(state.queue[state.currentSongIndex]);
    if (state.isPlaying) playSong();
    updateQueueUI();
}

function prevSong() {
    state.currentSongIndex = (state.currentSongIndex - 1 + state.queue.length) % state.queue.length;
    loadSong(state.queue[state.currentSongIndex]);
    if (state.isPlaying) playSong();
    updateQueueUI();
}

function playSpecificSong(song) {
    let index = state.queue.findIndex(s => s.id === song.id);
    if (index === -1) {
        // If song is not in queue, add it to the queue
        state.queue.push(song);
        index = state.queue.length - 1;
    }
    state.currentSongIndex = index; 
    loadSong(song); 
    playSong(); 
    updateQueueUI();
}

function formatTime(time) {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' + sec : sec}`;
}

function applyTheme(theme) {
    document.body.classList.toggle('light-mode', theme === 'light');
    document.body.classList.toggle('dark-mode', theme === 'dark');
    localStorage.setItem('yourtones_theme', theme);
}

/**
 * Event Listeners
 */
function setupEventListeners() {
    // Carousel scroll listeners
    document.addEventListener('click', (e) => {
        if (e.target.closest('.btn-scroll-left')) {
            const wrapper = e.target.closest('.grid-carousel-wrapper');
            if (wrapper) {
                const grid = wrapper.querySelector('.song-grid');
                if (grid) grid.scrollBy({ left: -300, behavior: 'smooth' });
            }
        } else if (e.target.closest('.btn-scroll-right')) {
            const wrapper = e.target.closest('.grid-carousel-wrapper');
            if (wrapper) {
                const grid = wrapper.querySelector('.song-grid');
                if (grid) grid.scrollBy({ left: 300, behavior: 'smooth' });
            }
        }
    });

    elements.btnPlayPause.addEventListener('click', () => state.isPlaying ? pauseSong() : playSong());
    elements.btnNext.addEventListener('click', nextSong);
    elements.btnPrev.addEventListener('click', prevSong);
    elements.playerLike.addEventListener('click', () => {
        const currentSong = state.queue[state.currentSongIndex];
        if (currentSong) {
            toggleLikeSpecific(currentSong.id);
            // Refresh view to update heart icons
            const activeView = document.querySelector('.nav-link.active')?.getAttribute('data-view') || 'home';
            handleNavigation(activeView);
        }
    });
    audio.addEventListener('timeupdate', (e) => {
        if (state.isSeeking) return;
        const { duration, currentTime } = e.srcElement;
        const progress = (currentTime / duration) * 100;
        elements.seekBar.value = progress;
        elements.seekProgress.style.width = `${progress}%`;
        elements.currentTime.innerText = formatTime(currentTime);
    });
    audio.addEventListener('ended', nextSong);
    
    elements.seekBar.addEventListener('mousedown', () => state.isSeeking = true);
    elements.seekBar.addEventListener('touchstart', () => state.isSeeking = true);
    elements.seekBar.addEventListener('mouseup', () => state.isSeeking = false);
    elements.seekBar.addEventListener('touchend', () => state.isSeeking = false);

    elements.seekBar.addEventListener('input', (e) => {
        const progress = e.target.value;
        elements.seekProgress.style.width = `${progress}%`;
        if (audio.duration) {
            elements.currentTime.innerText = formatTime((progress / 100) * audio.duration);
        }
    });

    elements.seekBar.addEventListener('change', (e) => {
        if (audio.duration) {
            audio.currentTime = (e.target.value / 100) * audio.duration;
        }
        state.isSeeking = false;
    });

    elements.volumeBar.addEventListener('input', (e) => audio.volume = e.target.value / 100);
    elements.themeToggle.addEventListener('click', () => {
        const newTheme = document.body.classList.contains('light-mode') ? 'dark' : 'light';
        applyTheme(newTheme);
    });
    elements.languageSelect.addEventListener('change', (e) => applyLanguage(e.target.value));
    elements.btnQueue.addEventListener('click', () => {
        const isQueueVisible = !elements.queueList.classList.contains('hidden');
        const isPanelHidden = elements.rightPanel.classList.contains('hidden');

        if (isPanelHidden || !isQueueVisible) {
            elements.rightPanel.classList.remove('hidden');
            elements.queueList.classList.remove('hidden');
            elements.lyricsContainer.classList.add('hidden');
            elements.panelTitle.innerText = "Next up";
            updateQueueUI();
        } else {
            elements.rightPanel.classList.add('hidden');
        }
    });
    elements.btnLyrics.addEventListener('click', toggleLyrics);
    elements.btnClosePanel.addEventListener('click', () => elements.rightPanel.classList.add('hidden'));

    // Search Event Listeners
    elements.searchInput.addEventListener('input', (e) => {
        handleSearch(e.target.value);
    });

    elements.searchInput.addEventListener('focus', () => {
        if (state.searchHistory.length > 0 && !elements.searchInput.value) {
            elements.searchHistoryDropdown.classList.remove('hidden');
        }
    });

    elements.searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addToSearchHistory(elements.searchInput.value);
            elements.searchHistoryDropdown.classList.add('hidden');
        }
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            elements.searchHistoryDropdown.classList.add('hidden');
        }
    });

    elements.btnClearSearch.addEventListener('click', () => {
        elements.searchInput.value = '';
        handleSearch('');
        elements.searchInput.focus();
    });

    elements.btnClearHistory.addEventListener('click', clearSearchHistory);

    // Upload Event Listeners
    if (elements.uploadInput) {
        elements.uploadInput.addEventListener('change', handleFileUpload);
    }

    elements.btnCreatePlaylist.addEventListener('click', (e) => {
        e.preventDefault();
        const name = prompt("Enter new playlist name:");
        if (name) {
            const newPlaylist = {
                id: 'pl' + Date.now(),
                title: name,
                songs: []
            };
            state.playlists.push(newPlaylist);
            localStorage.setItem('yourtones_playlists', JSON.stringify(state.playlists));
            alert(`Playlist "${name}" created successfully!`);
        }
    });

    elements.btnCreateLibrary.addEventListener('click', (e) => {
        e.preventDefault();
        const name = prompt("Enter new library name:");
        if (name) {
            alert(`Library "${name}" created! (Cloud sync starting...)`);
        }
    });

    elements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const view = link.getAttribute('data-view');
            handleNavigation(view);
        });
    });
    elements.userProfile.addEventListener('click', () => {
        handleNavigation('settings');
    });
}

function handleNavigation(view) {
    if (!view) return;

    // Update active class on sidebar links
    elements.navLinks.forEach(link => {
        if (link.getAttribute('data-view') === view) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    document.querySelectorAll('.view-container > section').forEach(s => s.classList.add('hidden'));
    
    if (view === 'settings') {
        elements.views.settings.classList.remove('hidden');
    } else if (view === 'library') {
        elements.views.library.classList.remove('hidden');
        renderSongs(state.uploadedSongs, "Your Uploads", elements.libraryGrid);
    } else {
        elements.views.home.classList.remove('hidden');
        if (view === 'favorites') {
            renderSongs(state.allSongs.filter(s => state.favorites.includes(s.id)), "Favorites");
            renderSongs([], "", elements.likedSongsGrid); // Hide Liked Songs section on dedicated favorites page
        }
        else if (view === 'recent') {
            renderSongs(state.history, "Recently Played");
            renderSongs([], "", elements.likedSongsGrid);
        }
        else if (view === 'home' || view === 'explore' || view === 'playlists') {
            renderSongs(state.allSongs, "Quick Picks");
            
            // Ensure Uploaded Songs are visible on home page
            if (state.uploadedSongs.length > 0) {
                renderSongs(state.uploadedSongs, "Recently Uploaded", elements.uploadedSongsGrid);
            } else {
                if (elements.uploadedSongsGrid) {
                    elements.uploadedSongsGrid.style.display = 'none';
                    if (elements.uploadedSongsGrid.previousElementSibling) {
                        elements.uploadedSongsGrid.previousElementSibling.style.display = 'none';
                    }
                }
            }

            // Also show Liked Songs on dashboard if any exist
            const likedSongs = state.allSongs.filter(s => state.favorites.includes(s.id));
            renderSongs(likedSongs, "Liked Songs", elements.likedSongsGrid);
        }
    }
}

init();
