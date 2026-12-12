const API_BASE = "http://localhost:3001/api";
const STORAGE_KEY = "rana_jbeily_blog_db_v1";
const ADMIN_PASSCODE = "rana2026";
const PAGE_STEP = 6;

const DEFAULT_DB = {
  articles: [
    {
      id: "001",
      title: "Whispers of Quiet Mornings",
      article_type: "Reflection",
      date_published: "2026-11-18",
      image: "assets/art-001.svg",
      excerpt: "Why starting the day slowly with a warm cup and no rush helps me hear my own thoughts clearly.",
      content: "I used to think a good morning meant checking messages right away and planning every single minute. Lately, I have been trying something much simpler: sitting quietly for ten minutes before looking at a screen.\n\nYou do not need big life changes to feel a small shift in mood. Sometimes just noticing the light coming through the window and taking a slow breath is enough to start gently.",
      likes: [{ full_name: "Nour Haddad", created_at: "2026-11-19" }],
      comments: [{ id: "c-101", full_name: "Maya Khoury", text: "So simple and true. I really like how easy this is to read.", created_at: "2026-11-20" }]
    },
    {
      id: "002",
      title: "Why I Keep My Writing Simple",
      article_type: "Personal",
      date_published: "2026-11-24",
      image: "assets/art-004.svg",
      excerpt: "Big words never made an idea feel closer to me. Plain language feels honest, warm, and real.",
      content: "When I first thought about writing a blog, I worried that my sentences sounded too ordinary. I wondered if I should search for fancier words to sound more 'serious'.\n\nThen I realized I want this space to feel like a conversation between friends. If an idea is clear in plain words, it reaches people much faster without making anyone feel left out.",
      likes: [{ full_name: "Karim Mansour", created_at: "2026-11-25" }],
      comments: []
    },
    {
      id: "003",
      title: "Learning Things One Step at a Time",
      article_type: "Learning",
      date_published: "2026-11-29",
      image: "assets/art-003.svg",
      excerpt: "You do not have to be an expert before you begin exploring a new topic or sharing what you notice.",
      content: "A lot of people wait until they know everything before they speak or write. If I waited for that, I would probably never start.\n\nBeing a beginner has its own quiet joy. You get to ask basic questions, make small mistakes, and celebrate tiny discoveries along the way.",
      likes: [],
      comments: []
    },
    {
      id: "004",
      title: "Small Habits That Stay With Me",
      article_type: "Lifestyle",
      date_published: "2026-12-03",
      image: "assets/art-002.svg",
      excerpt: "Gentle daily routines that fit real life instead of demanding perfection every single day.",
      content: "Strict routines often fall apart the moment a busy day happens. Gentle habits work better because they bend without breaking.\n\nWriting two lines in a notebook, stepping outside for fresh air, or tidying one small corner before sleep—tiny actions add up softly.",
      likes: [],
      comments: []
    },
    {
      id: "005",
      title: "Looking at the Sea When Words Feel Stuck",
      article_type: "Reflection",
      date_published: "2026-12-07",
      image: "assets/art-005.svg",
      excerpt: "Stepping away from a blank page often brings back the exact thought I was searching for.",
      content: "Whenever I stare at a blank screen trying to force a sentence, nothing comes out. Walking outside and watching movement—waves, clouds, people passing by—resets my mind.\n\nIdeas usually arrive when I stop chasing them so hard.",
      likes: [],
      comments: []
    },
    {
      id: "006",
      title: "An Open Invitation to Anyone Reading",
      article_type: "Community",
      date_published: "2026-12-10",
      image: "assets/art-006.svg",
      excerpt: "No matter your age, background, or how much you already know, you belong in this conversation.",
      content: "This blog is not a classroom and you never need a special title to read or leave a note here.\n\nWhether you read one paragraph or a whole post, I am grateful you stopped by. Share your name on a like or comment whenever a thought resonates with you.",
      likes: [],
      comments: []
    }
  ]
};

let state = {
  db: null,
  backendOnline: false,
  visibleCount: PAGE_STEP,
  selectedType: "All",
  activeArticleId: null
};

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function saveLocalDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function loadLocalDb() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveLocalDb(DEFAULT_DB);
    return structuredClone(DEFAULT_DB);
  }
  try {
    return JSON.parse(raw);
  } catch {
    saveLocalDb(DEFAULT_DB);
    return structuredClone(DEFAULT_DB);
  }
}

async function fetchDb() {
  try {
    const res = await fetch(`${API_BASE}/db`, { cache: "no-store" });
    if (!res.ok) throw new Error("Offline");
    const data = await res.json();
    state.backendOnline = true;
    state.db = data;
    saveLocalDb(data);
  } catch {
    state.backendOnline = false;
    state.db = loadLocalDb();
  }
  updateBackendBadge();
}

function updateBackendBadge() {
  const badge = document.getElementById("backendStatusBadge");
  if (!badge) return;
  badge.textContent = state.backendOnline ? "Database: Connected (db.json)" : "Database: Browser Storage Mode";
}

function renderHeroShowcase() {
  const leftEl = document.getElementById("heroLeftStack");
  const centerEl = document.getElementById("heroCenterFeature");
  const rightEl = document.getElementById("heroRightCard");
  if (!leftEl || !centerEl || !rightEl) return;

  const articles = state.db.articles || [];
  const a1 = articles[0];
  const a2 = articles[1];
  const a3 = articles[2];
  const a4 = articles[3] || articles[0];

  leftEl.innerHTML = [a1, a2]
    .filter(Boolean)
    .map(
      (art) => `
      <div class="hero-mini-card" onclick="openArticleModal('${escapeHtml(art.id)}')">
        <img src="${escapeHtml(art.image)}" alt="${escapeHtml(art.title)}" />
        <div class="card-scrim">
          <div class="card-top-badges">
            <span class="pill-tag">${escapeHtml(art.article_type)}</span>
            <span class="pill-tag">${escapeHtml(art.date_published)}</span>
          </div>
          <h2 class="card-title-overlay">${escapeHtml(art.title)}</h2>
        </div>
      </div>
    `
    )
    .join("");

  if (a4) {
    centerEl.innerHTML = `
      <div class="hero-center-card" onclick="openArticleModal('${escapeHtml(a4.id)}')">
        <img src="${escapeHtml(a4.image)}" alt="${escapeHtml(a4.title)}" />
        <div class="card-scrim">
          <div class="card-top-badges">
            <span class="pill-tag">${escapeHtml(a4.article_type)}</span>
            <span class="pill-tag">${escapeHtml(a4.date_published)}</span>
          </div>
          <h2 class="center-title-bar italic-brand">${escapeHtml(a4.title)}</h2>
        </div>
      </div>
    `;
  }

  if (a3) {
    rightEl.innerHTML = `
      <div class="hero-mini-card" onclick="openArticleModal('${escapeHtml(a3.id)}')">
        <img src="${escapeHtml(a3.image)}" alt="${escapeHtml(a3.title)}" />
        <div class="card-scrim">
          <div class="card-top-badges">
            <span class="pill-tag">${escapeHtml(a3.article_type)}</span>
            <span class="pill-tag">${escapeHtml(a3.date_published)}</span>
          </div>
          <h2 class="card-title-overlay">${escapeHtml(a3.title)}</h2>
        </div>
      </div>
    `;
  }
}

function renderArticlesStream() {
  const listEl = document.getElementById("articlesList");
  const seeMoreBtn = document.getElementById("seeMoreBtn");
  const noteEl = document.getElementById("streamCountNote");
  if (!listEl) return;

  const filtered = (state.db.articles || []).filter((art) =>
    state.selectedType === "All" ? true : art.article_type === state.selectedType
  );
  const visible = filtered.slice(0, state.visibleCount);

  listEl.innerHTML = visible
    .map(
      (art) => `
      <article class="article-card">
        <img src="${escapeHtml(art.image)}" alt="${escapeHtml(art.title)}" class="article-thumb" />
        <div class="article-card-body">
          <div class="article-meta-row">
            <span>${escapeHtml(art.article_type)}</span>
            <span>${escapeHtml(art.date_published)}</span>
          </div>
          <h3 class="article-card-title">${escapeHtml(art.title)}</h3>
          <p class="article-excerpt">${escapeHtml(art.excerpt)}</p>
          <div class="article-card-footer">
            <span>${(art.likes || []).length} likes &middot; ${(art.comments || []).length} comments</span>
            <button type="button" class="btn-small" onclick="openArticleModal('${escapeHtml(art.id)}')">Read</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  if (seeMoreBtn) seeMoreBtn.hidden = visible.length >= filtered.length;
  if (noteEl) noteEl.textContent = `Showing ${visible.length} of ${filtered.length} articles`;
}

function openArticleModal(articleId) {
  const art = (state.db.articles || []).find((a) => String(a.id) === String(articleId));
  if (!art) return;

  state.activeArticleId = art.id;
  document.getElementById("modalMeta").textContent = `${art.article_type} · ${art.date_published}`;
  const imgEl = document.getElementById("modalImage");
  imgEl.src = art.image;
  imgEl.alt = art.title;
  document.getElementById("modalTitle").textContent = art.title;

  document.getElementById("modalBody").innerHTML = String(art.content || "")
    .split(/\n+/)
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");

  renderArticleInteractions(art);
  document.getElementById("articleModal").hidden = false;
}

function closeArticleModal() {
  state.activeArticleId = null;
  document.getElementById("articleModal").hidden = true;
}

function renderArticleInteractions(art) {
  const likes = art.likes || [];
  const comments = art.comments || [];

  document.getElementById("modalLikeCount").textContent = likes.length;
  document.getElementById("modalCommentCount").textContent = comments.length;

  document.getElementById("likesList").innerHTML = likes.length
    ? likes.map((l) => `<span class="name-chip">${escapeHtml(l.full_name)}</span>`).join("")
    : `<span class="hint-text">No likes yet.</span>`;

  document.getElementById("commentsList").innerHTML = comments.length
    ? comments
        .map(
          (c) => `
          <div class="comment-item">
            <div class="comment-author">${escapeHtml(c.full_name)}</div>
            <p class="comment-text">${escapeHtml(c.text)}</p>
          </div>
        `
        )
        .join("")
    : `<span class="hint-text">No comments yet.</span>`;
}

async function handleAddLike(e) {
  e.preventDefault();
  const input = document.getElementById("likeFullName");
  const full_name = input.value.trim();
  if (!full_name || !state.activeArticleId) return;

  if (state.backendOnline) {
    await fetch(`${API_BASE}/articles/${encodeURIComponent(state.activeArticleId)}/likes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name })
    });
    await fetchDb();
  } else {
    const art = state.db.articles.find((a) => String(a.id) === String(state.activeArticleId));
    if (art) {
      art.likes.push({ full_name, created_at: new Date().toISOString().slice(0, 10) });
      saveLocalDb(state.db);
    }
  }

  input.value = "";
  const updated = state.db.articles.find((a) => String(a.id) === String(state.activeArticleId));
  if (updated) renderArticleInteractions(updated);
  renderArticlesStream();
}

async function handleAddComment(e) {
  e.preventDefault();
  const nameInput = document.getElementById("commentFullName");
  const textInput = document.getElementById("commentText");
  const full_name = nameInput.value.trim();
  const text = textInput.value.trim();
  if (!full_name || !text || !state.activeArticleId) return;

  if (state.backendOnline) {
    await fetch(`${API_BASE}/articles/${encodeURIComponent(state.activeArticleId)}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name, text })
    });
    await fetchDb();
  } else {
    const art = state.db.articles.find((a) => String(a.id) === String(state.activeArticleId));
    if (art) {
      art.comments.push({
        id: "c-" + Date.now(),
        full_name,
        text,
        created_at: new Date().toISOString().slice(0, 10)
      });
      saveLocalDb(state.db);
    }
  }

  nameInput.value = "";
  textInput.value = "";
  const updated = state.db.articles.find((a) => String(a.id) === String(state.activeArticleId));
  if (updated) renderArticleInteractions(updated);
  renderArticlesStream();
}

function initAdminPage() {
  const loginForm = document.getElementById("adminLoginForm");
  if (!loginForm) return;

  if (sessionStorage.getItem("rana_admin_unlocked") === "1") {
    document.getElementById("adminLoginBox").hidden = true;
    document.getElementById("adminWorkspace").hidden = false;
    renderAdminArticles();
  }

  const dateEl = document.getElementById("artDate");
  if (dateEl && !dateEl.value) dateEl.value = new Date().toISOString().slice(0, 10);

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (document.getElementById("adminPasscodeInput").value === ADMIN_PASSCODE) {
      sessionStorage.setItem("rana_admin_unlocked", "1");
      document.getElementById("adminLoginBox").hidden = true;
      document.getElementById("adminWorkspace").hidden = false;
      document.getElementById("loginError").textContent = "";
      renderAdminArticles();
    } else {
      document.getElementById("loginError").textContent = "Invalid passcode.";
    }
  });

  const fileInput = document.getElementById("artImageFile");
  if (fileInput) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById("artImage").value = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("articleForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = document.getElementById("editArticleId").value.trim();
    const payload = {
      title: document.getElementById("artTitle").value.trim(),
      article_type: document.getElementById("artType").value,
      date_published: document.getElementById("artDate").value,
      image: document.getElementById("artImage").value.trim(),
      excerpt: document.getElementById("artExcerpt").value.trim(),
      content: document.getElementById("artContent").value.trim()
    };

    if (editId) {
      if (state.backendOnline) {
        await fetch(`${API_BASE}/articles/${encodeURIComponent(editId)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        await fetchDb();
      } else {
        const target = state.db.articles.find((a) => String(a.id) === String(editId));
        if (target) Object.assign(target, payload);
        saveLocalDb(state.db);
      }
      document.getElementById("adminFormMessage").textContent = "Article updated.";
    } else {
      const newArticle = { id: String(Date.now()), ...payload, likes: [], comments: [] };
      if (state.backendOnline) {
        await fetch(`${API_BASE}/articles`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newArticle)
        });
        await fetchDb();
      } else {
        state.db.articles.unshift(newArticle);
        saveLocalDb(state.db);
      }
      document.getElementById("adminFormMessage").textContent = "Article published.";
    }

    resetAdminForm();
    renderAdminArticles();
  });

  document.getElementById("cancelEditBtn").addEventListener("click", resetAdminForm);
  document.getElementById("resetSeedBtn").addEventListener("click", async () => {
    if (state.backendOnline) {
      await fetch(`${API_BASE}/reset`, { method: "POST" });
      await fetchDb();
    } else {
      state.db = structuredClone(DEFAULT_DB);
      saveLocalDb(state.db);
    }
    resetAdminForm();
    renderAdminArticles();
    document.getElementById("adminFormMessage").textContent = "Sample database restored.";
  });
}

function resetAdminForm() {
  document.getElementById("editArticleId").value = "";
  document.getElementById("formHeading").textContent = "Submit New Article";
  document.getElementById("saveArticleBtn").textContent = "Publish Article";
  document.getElementById("cancelEditBtn").hidden = true;
  document.getElementById("articleForm").reset();
  document.getElementById("artDate").value = new Date().toISOString().slice(0, 10);
}

function startEditArticle(id) {
  const art = (state.db.articles || []).find((a) => String(a.id) === String(id));
  if (!art) return;
  document.getElementById("editArticleId").value = art.id;
  document.getElementById("formHeading").textContent = "Update Article";
  document.getElementById("saveArticleBtn").textContent = "Update Article";
  document.getElementById("cancelEditBtn").hidden = false;
  document.getElementById("artTitle").value = art.title;
  document.getElementById("artType").value = art.article_type;
  document.getElementById("artDate").value = art.date_published;
  document.getElementById("artImage").value = art.image;
  document.getElementById("artExcerpt").value = art.excerpt;
  document.getElementById("artContent").value = art.content;
}

async function deleteArticle(id) {
  if (state.backendOnline) {
    await fetch(`${API_BASE}/articles/${encodeURIComponent(id)}`, { method: "DELETE" });
    await fetchDb();
  } else {
    state.db.articles = state.db.articles.filter((a) => String(a.id) !== String(id));
    saveLocalDb(state.db);
  }
  renderAdminArticles();
}

async function deleteLike(articleId, index) {
  if (state.backendOnline) {
    await fetch(`${API_BASE}/articles/${encodeURIComponent(articleId)}/likes/${index}`, { method: "DELETE" });
    await fetchDb();
  } else {
    const art = state.db.articles.find((a) => String(a.id) === String(articleId));
    if (art) {
      art.likes.splice(index, 1);
      saveLocalDb(state.db);
    }
  }
  renderAdminArticles();
}

async function deleteComment(articleId, commentId) {
  if (state.backendOnline) {
    await fetch(`${API_BASE}/articles/${encodeURIComponent(articleId)}/comments/${encodeURIComponent(commentId)}`, {
      method: "DELETE"
    });
    await fetchDb();
  } else {
    const art = state.db.articles.find((a) => String(a.id) === String(articleId));
    if (art) {
      art.comments = art.comments.filter((c) => String(c.id) !== String(commentId));
      saveLocalDb(state.db);
    }
  }
  renderAdminArticles();
}

function renderAdminArticles() {
  const listEl = document.getElementById("adminArticlesList");
  const countEl = document.getElementById("adminArticleCount");
  if (!listEl) return;

  const articles = state.db.articles || [];
  if (countEl) countEl.textContent = articles.length;

  listEl.innerHTML = articles
    .map(
      (art) => `
      <div class="admin-article-item">
        <div class="admin-item-top">
          <div>
            <strong>${escapeHtml(art.title)}</strong>
            <div class="muted-note">${escapeHtml(art.article_type)} &middot; ${escapeHtml(art.date_published)}</div>
          </div>
          <div class="admin-item-btns">
            <button type="button" class="btn-small" onclick="startEditArticle('${escapeHtml(art.id)}')">Edit</button>
            <button type="button" class="btn-small danger" onclick="deleteArticle('${escapeHtml(art.id)}')">Delete</button>
          </div>
        </div>
        <div class="name-chips">
          ${(art.likes || [])
            .map(
              (l, idx) => `
              <span class="name-chip">
                Like: ${escapeHtml(l.full_name)}
                <button type="button" class="btn-small danger" onclick="deleteLike('${escapeHtml(art.id)}', ${idx})">&times;</button>
              </span>
            `
            )
            .join("")}
        </div>
        <div class="comments-list">
          ${(art.comments || [])
            .map(
              (c) => `
              <div class="comment-item">
                <div class="admin-item-top">
                  <span class="comment-author">${escapeHtml(c.full_name)}</span>
                  <button type="button" class="btn-small danger" onclick="deleteComment('${escapeHtml(art.id)}', '${escapeHtml(c.id)}')">Delete</button>
                </div>
                <p class="comment-text">${escapeHtml(c.text)}</p>
              </div>
            `
            )
            .join("")}
        </div>
      </div>
    `
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  await fetchDb();
  renderHeroShowcase();
  renderArticlesStream();
  initAdminPage();

  const seeMoreBtn = document.getElementById("seeMoreBtn");
  if (seeMoreBtn) {
    seeMoreBtn.addEventListener("click", () => {
      state.visibleCount += PAGE_STEP;
      renderArticlesStream();
    });
  }

  const typeFilter = document.getElementById("typeFilter");
  if (typeFilter) {
    typeFilter.addEventListener("change", (e) => {
      state.selectedType = e.target.value;
      state.visibleCount = PAGE_STEP;
      renderArticlesStream();
    });
  }

  const closeModalBtn = document.getElementById("closeModalBtn");
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeArticleModal);

  const modalBackdrop = document.getElementById("articleModal");
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeArticleModal();
    });
  }

  const likeForm = document.getElementById("likeForm");
  if (likeForm) likeForm.addEventListener("submit", handleAddLike);

  const commentForm = document.getElementById("commentForm");
  if (commentForm) commentForm.addEventListener("submit", handleAddComment);
});