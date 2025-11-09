// ========== DATA ==========
    const FEED_IMAGES = [
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=600&h=600&q=80',
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=600&h=600&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&h=600&q=80',
      'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&w=600&h=600&q=80',
      'https://wallpapercave.com/wp/wp8963442.jpg',
      'https://images.unsplash.com/photo-1501854140801-50d01698950b?auto=format&fit=crop&w=600&h=600&q=80'
    ];




    const EXPLORE_ITEMS = [
      { type: 'image', src: 'https://tse3.mm.bing.net/th/id/OIP.RNCQyNWNTaFBeT0yK7wH_gHaE8?rs=1&pid=ImgDetMain&o=7&rm=3', title: 'Machu Picchu', subtitle: 'Peru • UNESCO' },
      { type: 'image', src: 'https://tse3.mm.bing.net/th/id/OIP.jr4_DN8kLoAMABgkn--hRAHaEo?rs=1&pid=ImgDetMain&o=7&rm=3', title: '#Oceans', subtitle: 'Bali' },
      { type: 'video', src: 'https://images.unsplash.com/photo-1511795409834-4f1c6f1725d7?auto=format&fit=crop&w=600&h=600&q=80', title: 'At Timelapse', duration: '1:42' },
      { type: 'link', href: 'https://www.unesco.org', title: 'UNESCO World Heritage', subtitle: 'Official Portal' },
      { type: 'image', src: 'https://th.bing.com/th/id/OIP.eg1SDqZLdODQp2EewlXooAHaLH?w=115&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3', title: 'OG' },
      { type: 'image', src: 'https://tse1.mm.bing.net/th/id/OIP.kv3bXKKKn4X-ghW7tMbRUwHaHa?pid=ImgDet&w=184&h=184&c=7&dpr=1.3&o=7&rm=3', title: 'Travel', subtitle: 'India •Travel' },
      { type: 'short', src: 'https://th.bing.com/th/id/OIP.FO9KltN9RCZBzWLoHl2A6QHaFj?w=230&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3', title: 'SKYFALL:James Bond' },
      { type: 'link', href: 'https://youtu.be/6n9ySbgdC-I?si=1z7XXsKeMTwnmf99', title: 'UNESCO Indian heritage sities', platform: 'YouTube' }
    ];

    const FRIENDS = [
      { name: 'Alex Morgan', avatar: 'A', status: 'Online' },
      { name: 'Maya Johnson', avatar: 'M', status: 'Online' },
      { name: 'Tom Chen', avatar: 'T', status: 'Online' },
      { name: 'Sarah Williams', avatar: 'S', status: 'Online' }
    ];

    const SUGGESTIONS = [
      { id: 1, name: 'Emma Rodriguez', avatar: 'E', match: '92% match', following: false },
      { id: 2, name: 'Jack Wilson', avatar: 'J', match: '87% match', following: false },
      { id: 3, name: 'Lisa Thompson', avatar: 'L', match: '95% match', following: false }
    ];

    const MESSAGES = [
      { id: 1, name: 'Alex', avatar: 'A', text: 'Check out my new reel!', time: '2m', unread: 2 },
      { id: 2, name: 'Maya', avatar: 'M', text: 'Free to chat?', time: '1h', unread: 0 },
      { id: 3, name: 'Tom', avatar: 'T', text: 'Let’s collab!', time: '3h', unread: 1 }
    ];

    // ========== STATE ==========
    let posts = [];
    let currentPreview = null;

    // ========== INIT ==========
    document.addEventListener('DOMContentLoaded', () => {
      initPosts();
      renderFriends();
      renderSuggestions();
      renderMessages();
      bindEvents();
    });

    function initPosts() {
      posts = FEED_IMAGES.map((img, i) => ({
        id: i + 1,
        user: ['Alex', 'Maya', 'Tom', 'Sarah', 'Mike', 'Emma'][i % 6],
        avatar: ['A', 'M', 'T', 'S', 'M', 'E'][i % 6],
        content: [
          'Sunset magic in Bali 🌅 #TravelDiaries',
          'Urban jungle vibes 🏙️ #CityLife',
          'Mountain air, soul repair 🏔️',
          'Coffee, code, and creativity ☕💻',
          'Ocean therapy 🌊✨',
          'Street art speaks louder than words 🎨'
        ][i],
        image: img,
        likes: 342 + i * 47,
        comments: 24 + i * 3,
        shares: 12 + i * 2,
        timestamp: `${24 - i}h`,
        liked: false,
        saved: false,
        userComments: [
          { user: 'You', text: '🔥 Stunning!', time: '1h' },
          { user: 'Tom', text: 'Where is this??', time: '3h' }
        ]
      }));
      renderFeed();
      renderReels();
      renderExplore();
    }

    // ========== RENDER ==========
    function renderFeed() {
      const container = document.getElementById('feed-section');
      container.innerHTML = posts.map(post => `
        <div class="card fade-in" style="animation-delay: ${post.id * 0.05}s">
          <div class="post-header">
            <div class="user-info">
              <div class="avatar">${post.avatar}</div>
              <div class="user-meta">
                <h3>${post.user}</h3>
                <p>${post.timestamp}</p>
              </div>
            </div>
            <button class="more-btn" data-id="${post.id}">
              <i class="fas fa-ellipsis-h"></i>
            </button>
          </div>
          <div class="post-content">
            ${post.content}
          </div>
          <img src="${post.image}" alt="Post" class="post-image">
          <div class="post-actions">
            <button class="action-btn like-btn ${post.liked ? 'liked' : ''}" data-id="${post.id}">
              <i class="far ${post.liked ? 'fa-heart' : 'fa-heart'}"></i>
              <span>${post.likes}</span>
            </button>
            <button class="action-btn comment-btn" data-id="${post.id}">
              <i class="far fa-comment"></i>
              <span>${post.comments}</span>
            </button>
            <button class="action-btn share-btn" data-id="${post.id}">
              <i class="far fa-share-square"></i>
              <span>${post.shares}</span>
            </button>
            <button class="action-btn save-btn ${post.saved ? 'saved' : ''}" data-id="${post.id}">
              <i class="far ${post.saved ? 'fa-bookmark' : 'fa-bookmark'}"></i>
            </button>
          </div>
          <div class="comments">
            ${post.userComments.map(cmt => `
              <div class="comment">
                <div class="comment-avatar">${cmt.user.charAt(0)}</div>
                <div class="comment-content">
                  <h4>${cmt.user}</h4>
                  <p>${cmt.text}</p>
                  <div class="comment-time">${cmt.time}</div>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="add-comment">
            <input type="text" placeholder="Add a comment..." class="comment-input" data-post-id="${post.id}">
            <button class="add-comment-btn" data-post-id="${post.id}">Post</button>
          </div>
        </div>
      `).join('');
    }

    // filepath: 
// ...existing code...
const REEL_THUMBNAILS = [
  // reliable direct .mp4 demo files (replace with your own hosted mp4s)
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4"
];
// ...existing code...

function renderReels() {
  const container = document.getElementById('reels-section');
  const thumbs = REEL_THUMBNAILS.filter(t => typeof t === 'string' && t.trim().toLowerCase().endsWith('.mp4'));

  const titles = ['Golden Hour Flow', 'Tokyo Street Walk', 'Alpine Sunrise', 'Neon Nights', 'Road Edit', 'City Drift'];
  const authors = ['A','M','T','S','M','E'];

  // render video elements with poster + controls (controls left for debugging; remove if undesired)
  container.innerHTML = thumbs.map((src, i) => `
    <div class="reel-card" data-index="${i}">
      <video class="reel-thumb" src="${src}" muted loop playsinline preload="metadata" poster="https://via.placeholder.com/480x720?text=Reel+${i+1}" controls></video>
      <div class="reel-play">
        <i class="fas fa-play"></i>
      </div>
      <div class="reel-overlay">
        <div class="reel-title">${titles[i % titles.length]}</div>
        <div class="reel-meta"><span>${authors[i % authors.length]}</span> • <span>${Math.floor(Math.random() * 99) + 1}K views</span></div>
      </div>
    </div>
  `).join('');

  // style videos and attach handlers
  container.querySelectorAll('.reel-card').forEach(card => {
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.reel-play');

    if (!video) return;
    // ensure visible sizing
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'cover';
    video.style.display = 'block';

    if (playBtn) playBtn.style.display = 'flex';

    card.addEventListener('click', () => {
      if (video.paused) {
        video.play().catch(err => {
          // autoplay blocked or other play error
          console.warn('Play failed (user gesture required):', err);
        });
        card.classList.add('playing');
        if (playBtn) playBtn.style.display = 'none';
      } else {
        video.pause();
        card.classList.remove('playing');
        if (playBtn) playBtn.style.display = 'flex';
      }
    });

    // pause other videos when one plays
    video.addEventListener('play', () => {
      container.querySelectorAll('video').forEach(v => {
        if (v === video) return;
        try {
          v.pause();
          const p = v.parentElement;
          if (p) {
            p.classList.remove('playing');
            const playElem = p.querySelector('.reel-play');
            if (playElem) playElem.style.display = 'flex';
          }
        } catch (err) {
          console.warn('Error pausing other reel', err);
        }
      });
    });

    // show fallback if loading fails
    video.addEventListener('error', () => {
      console.warn('Reel failed to load:', video.src);
      video.style.display = 'none';
      card.classList.add('video-error');
      const title = card.querySelector('.reel-title');
      if (title) title.textContent = 'Unavailable';
      if (playBtn) playBtn.style.display = 'none';
    });
  });
}
// ...existing code...

    function renderExplore() {
      const container = document.getElementById('explore-section');
      container.innerHTML = EXPLORE_ITEMS.map((item, i) => {
        if (item.type === 'link') {
          return `
            <div class="explore-card">
              <div class="explore-link">
                <div class="explore-icon">
                  <i class="fas fa-link"></i>
                </div>
                <div class="explore-title">${item.title}</div>
                <div class="explore-sub">${item.subtitle || item.platform}</div>
              </div>
            </div>
          `;
        } else {
          const isShort = item.type === 'short';
          return `
            <div class="explore-card">
              <div style="position: relative;">
                <img src="${item.src}" alt="${item.title}" class="explore-img">
                ${(item.type === 'video' || isShort) ? `
                  <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; opacity: 0; transition: opacity 0.3s;">
                    <i class="fas fa-play" style="color: white; font-size: 2rem;"></i>
                  </div>
                  <div style="position: absolute; top: 0.5rem; right: 0.5rem; background: rgba(0,0,0,0.7); color: white; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem;">
                    ${item.duration}
                  </div>
                ` : ''}
              </div>
              <div class="explore-meta">
                <div class="explore-title">${item.title}</div>
                <div class="explore-sub">${item.subtitle}</div>
              </div>
            </div>
          `;
        }
      }).join('');
    }

    function renderFriends() {
      const container = document.getElementById('friends-list');
      container.innerHTML = FRIENDS.map(f => `
        <div class="friend-item">
          <div class="friend-avatar">${f.avatar}</div>
          <div>
            <div class="user-meta">
              <h3>${f.name}</h3>
              <p>${f.status}</p>
            </div>
          </div>
          <div class="online-dot"></div>
        </div>
      `).join('');
    }

    function renderSuggestions() {
      const container = document.getElementById('suggestions-list');
      container.innerHTML = SUGGESTIONS.map(s => `
        <div class="suggestion-item">
          <div class="suggestion-avatar">${s.avatar}</div>
          <div>
            <div class="user-meta">
              <h3>${s.name}</h3>
              <p>${s.match}</p>
            </div>
          </div>
          <button class="follow-btn ${s.following ? 'following' : ''}" data-id="${s.id}">
            ${s.following ? 'Following' : 'Follow'}
          </button>
        </div>
      `).join('');
    }

    function renderMessages() {
      const container = document.getElementById('messages-list');
      container.innerHTML = MESSAGES.map(m => `
        <div class="message-item" data-id="${m.id}">
          <div class="message-avatar">${m.avatar}</div>
          <div class="message-meta">
            <div class="message-name">${m.name}</div>
            <div class="message-preview">${m.text}</div>
          </div>
          <div style="text-align: right;">
            <div class="message-time">${m.time}</div>
            ${m.unread > 0 ? `<div class="unread-badge">${m.unread > 9 ? '9+' : m.unread}</div>` : ''}
          </div>
        </div>
      `).join('');
      
      // Update badge
      const totalUnread = MESSAGES.reduce((sum, m) => sum + m.unread, 0);
      const badge = document.querySelector('#messages-btn .badge');
      badge.textContent = totalUnread > 9 ? '9+' : totalUnread;
      badge.style.display = totalUnread > 0 ? 'flex' : 'none';
    }

    // ========== EVENT BINDING ==========
    function bindEvents() {
      // Tab switching
      document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          
          const tabName = tab.dataset.tab;
          document.getElementById('feed-section').style.display = tabName === 'feed' ? 'block' : 'none';
          document.getElementById('reels-section').style.display = tabName === 'reels' ? 'grid' : 'none';
          document.getElementById('explore-section').style.display = tabName === 'explore' ? 'grid' : 'none';
        });
      });

      // Modals
      document.getElementById('create-post-btn').addEventListener('click', () => {
        document.getElementById('modal-overlay').classList.add('active');
      });

      ['close-modal', 'cancel-btn', 'modal-overlay'].forEach(id => {
        document.getElementById(id).addEventListener('click', () => {
          document.getElementById('modal-overlay').classList.remove('active');
          document.getElementById('file-input').value = '';
          document.getElementById('preview-img').style.display = 'none';
          document.getElementById('preview-area').classList.remove('active');
          document.getElementById('post-caption').value = '';
          document.getElementById('post-location').value = '';
          document.getElementById('post-tags').value = '';
        });
      });

      // File input
      document.getElementById('preview-area').addEventListener('click', () => {
        document.getElementById('file-input').click();
      });

      document.getElementById('file-input').addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          const reader = new FileReader();
          reader.onload = (ev) => {
            document.getElementById('preview-img').src = ev.target.result;
            document.getElementById('preview-img').style.display = 'block';
            document.getElementById('preview-area').classList.add('active');
          };
          reader.readAsDataURL(e.target.files[0]);
        }
      });

      // Submit post
      document.getElementById('submit-btn').addEventListener('click', () => {
        const caption = document.getElementById('post-caption').value.trim();
        if (caption || document.getElementById('preview-img').src) {
          const newPost = {
            id: posts.length + 1,
            user: 'You',
            avatar: 'Y',
            content: caption || 'Shared a moment ✨',
            image: document.getElementById('preview-img').src || FEED_IMAGES[0],
            likes: 0,
            comments: 0,
            shares: 0,
            timestamp: 'Now',
            liked: false,
            saved: false,
            userComments: []
          };
          posts.unshift(newPost);
          renderFeed();
          document.getElementById('modal-overlay').classList.remove('active');
        }
      });

      // Messages
      document.getElementById('messages-btn').addEventListener('click', () => {
        document.getElementById('messages-modal').classList.add('active');
        // Clear badge
        const badge = document.querySelector('#messages-btn .badge');
        badge.style.display = 'none';
        MESSAGES.forEach(m => m.unread = 0);
      });

      document.getElementById('close-messages').addEventListener('click', () => {
        document.getElementById('messages-modal').classList.remove('active');
      });

      // Dynamic actions (delegation)
      document.addEventListener('click', (e) => {
        // Like
        if (e.target.closest('.like-btn')) {
          const btn = e.target.closest('.like-btn');
          const id = parseInt(btn.dataset.id);
          const post = posts.find(p => p.id === id);
          if (post) {
            post.liked = !post.liked;
            post.likes += post.liked ? 1 : -1;
            btn.classList.toggle('liked');
            btn.innerHTML = `
              <i class="far ${post.liked ? 'fa-heart' : 'fa-heart'}"></i>
              <span>${post.likes}</span>
            `;
          }
        }

        // Save
        if (e.target.closest('.save-btn')) {
          const btn = e.target.closest('.save-btn');
          const id = parseInt(btn.dataset.id);
          const post = posts.find(p => p.id === id);
          if (post) {
            post.saved = !post.saved;
            btn.classList.toggle('saved');
            btn.innerHTML = `
              <i class="far ${post.saved ? 'fa-bookmark' : 'fa-bookmark'}"></i>
            `;
          }
        }

        // Follow
        if (e.target.closest('.follow-btn')) {
          const btn = e.target.closest('.follow-btn');
          const id = parseInt(btn.dataset.id);
          const suggestion = SUGGESTIONS.find(s => s.id === id);
          if (suggestion) {
            suggestion.following = !suggestion.following;
            btn.classList.toggle('following');
            btn.textContent = suggestion.following ? 'Following' : 'Follow';
          }
        }

        // Comment
        if (e.target.classList.contains('add-comment-btn')) {
          const postId = parseInt(e.target.dataset.postId);
          const input = document.querySelector(`.comment-input[data-post-id="${postId}"]`);
          const text = input.value.trim();
          if (text) {
            const post = posts.find(p => p.id === postId);
            if (post) {
              post.userComments.push({
                user: 'You',
                text,
                time: 'Just now'
              });
              post.comments++;
              renderFeed();
              input.value = '';
            }
          }
        }

        // Message select
        if (e.target.closest('.message-item')) {
          const id = parseInt(e.target.closest('.message-item').dataset.id);
          const msg = MESSAGES.find(m => m.id === id);
          if (msg && msg.unread > 0) {
            msg.unread = 0;
            renderMessages();
          }
          alert(`Opening chat with ${msg.name}`);
        }
      });
    }