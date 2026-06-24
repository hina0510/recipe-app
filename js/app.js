/* App — Main SPA Controller */

// Screens that show bottom navigation
const SCREENS_WITH_NAV = ['screen-home', 'screen-detail', 'screen-share', 'screen-mypage'];

// Screens that require authentication
const PROTECTED_SCREENS = [
  'screen-home', 'screen-detail', 'screen-create',
  'screen-edit', 'screen-mypage', 'screen-share'
];

const App = {
  currentScreen: 'screen-onboarding',
  currentTab: '1',
  screenHistory: [],
  _logoutInProgress: false,

  // Initialize App
  async init() {
    if (typeof window.Kakao !== 'undefined' && !window.Kakao.isInitialized()) {
      window.Kakao.init('559521190aef547170de4a545b38bb51');
    }
    this.setupEventListeners();
    this.checkAuthState();
    try {
      const { session } = await Auth.getSession();
      if (session) Auth.currentUser = session.user;
      this.navigate(session ? 'screen-home' : 'screen-onboarding');
    } catch {
      this.navigate('screen-onboarding');
    }
  },

  // Setup Event Listeners
  setupEventListeners() {
    // Bottom Navigation — 이벤트 위임으로 등록
    const bottomNav = document.getElementById('bottom-nav');
    if (bottomNav) {
      bottomNav.addEventListener('click', (e) => {
        const item = e.target.closest('.nav-item');
        if (!item) return;
        const screenId = item.dataset.screen;
        const tabId = item.dataset.tab || '1';
        if (screenId) this.navigate(screenId, tabId);
      });
    }

    // Profile Avatar Edit
    const btnAvatarEdit = document.getElementById('btn-avatar-edit');
    const avatarInput = document.getElementById('avatar-input');
    if (btnAvatarEdit && avatarInput) {
      btnAvatarEdit.addEventListener('click', () => avatarInput.click());

      avatarInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        avatarInput.value = '';
        if (!file) return;

        if (!file.type.startsWith('image/')) {
          this.showToast('이미지 파일만 업로드할 수 있습니다');
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          this.showToast('이미지 크기는 5MB 이하여야 합니다');
          return;
        }

        // 즉시 미리보기 반영
        const reader = new FileReader();
        reader.onload = (ev) => {
          const avatarEl = document.getElementById('profile-avatar');
          if (avatarEl) avatarEl.innerHTML = `<img src="${ev.target.result}" alt="프로필 사진" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`;
        };
        reader.readAsDataURL(file);

        const { error } = await Auth.updateAvatar(file);
        if (error) {
          this.showToast('프로필 사진 업로드에 실패했습니다');
          return;
        }
        this.showToast('프로필 사진이 변경되었습니다');
      });
    }

    // Header Profile Icon — login state routing
    const btnHeaderProfile = document.getElementById('btn-header-profile');
    if (btnHeaderProfile) {
      btnHeaderProfile.addEventListener('click', () => {
        this.navigate(Auth.isLoggedIn() ? 'screen-mypage' : 'screen-login');
      });
    }

    // Back Button (Will be used in screens)
    document.addEventListener('click', (e) => {
      if (e.target.closest('.btn-back')) {
        this.goBack();
      }
    });

    // Modal Overlay Click (Close on overlay click)
    const modalDelete = document.getElementById('modal-delete');
    if (modalDelete) {
      modalDelete.addEventListener('click', (e) => {
        // Close modal only if clicking the overlay itself, not the sheet
        if (e.target === modalDelete) {
          this.closeDeleteModal();
        }
      });
    }

    // Share Modal Overlay Click
    const modalShare = document.getElementById('modal-share');
    if (modalShare) {
      modalShare.addEventListener('click', (e) => {
        // Close modal only if clicking the overlay itself, not the sheet
        if (e.target === modalShare) {
          this.closeShareModal();
        }
      });
    }

    // MyInfo Modal Overlay Click
    const modalMyinfo = document.getElementById('modal-myinfo');
    if (modalMyinfo) {
      modalMyinfo.addEventListener('click', (e) => {
        if (e.target === modalMyinfo) this.closeMyInfoModal();
      });
    }

    // AppGuide Modal Overlay Click
    const modalAppguide = document.getElementById('modal-appguide');
    if (modalAppguide) {
      modalAppguide.addEventListener('click', (e) => {
        if (e.target === modalAppguide) this.closeAppGuideModal();
      });
    }

    // Search Input (Home Screen) - Setup on home screen load
    // Will be attached in renderHomeScreen instead

    // Login Form Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleLoginSubmit();
      });
    }

    // Signup Form Submit
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSignupSubmit();
      });
    }
  },

  // Handle Login Form Submit
  async handleLoginSubmit() {
    const form = document.getElementById('login-form');
    const email = form.querySelector('input[name="email"]').value.trim();
    const password = form.querySelector('input[name="password"]').value;

    if (!email || !password) {
      this.showToast('이메일과 비밀번호를 입력해주세요');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '로그인 중...'; }

    const { error } = await Auth.signIn(email, password);

    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '로그인'; }

    if (error) {
      this.showToast('이메일 또는 비밀번호가 올바르지 않습니다');
      return;
    }

    this.showToast('로그인되었습니다');
    setTimeout(() => this.navigate('screen-home'), 500);
  },

  // Handle Signup Form Submit
  async handleSignupSubmit() {
    const form = document.getElementById('signup-form');
    const name = form.querySelector('input[name="name"]').value.trim();
    const email = form.querySelector('input[name="email"]').value.trim();
    const password = form.querySelector('input[name="password"]').value;

    if (!name || !email || !password) {
      this.showToast('모든 항목을 입력해주세요');
      return;
    }

    if (password.length < 8) {
      this.showToast('비밀번호는 8자 이상이어야 합니다');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '가입 중...'; }

    const { error } = await Auth.signUp(name, email, password);

    if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '가입하기'; }

    if (error) {
      this.showToast(error.message || '회원가입에 실패했습니다');
      return;
    }

    this.showToast('회원가입이 완료되었습니다. 이메일을 확인해주세요');
    setTimeout(() => this.navigate('screen-login'), 1000);
  },

  // Navigate to Screen
  // tabId: 탭 클릭에서 명시적으로 전달 — null이면 screenTabMap 기본값 적용
  navigate(screenId, tabId = null) {
    if (PROTECTED_SCREENS.includes(screenId) && !Auth.isLoggedIn()) {
      this.showToast('로그인이 필요합니다');
      screenId = 'screen-login';
      tabId = null;
    }

    // 탭 클릭에서 tabId를 명시한 경우 그대로 사용,
    // 프로그램적 navigate()는 screenTabMap 기본값 적용
    if (tabId !== null) {
      this.currentTab = tabId;
    } else {
      const screenTabMap = {
        'screen-home': '1',
        'screen-create': '3',
        'screen-mypage': '4'
        // detail/share/edit은 null → 이전 currentTab 유지
      };
      if (screenTabMap[screenId]) {
        this.currentTab = screenTabMap[screenId];
      }
    }

    const isSameScreen = this.currentScreen === screenId;

    if (!isSameScreen) {
      this.screenHistory.push(this.currentScreen);
      const currentEl = document.getElementById(this.currentScreen);
      if (currentEl) currentEl.classList.remove('is-active');
      const newEl = document.getElementById(screenId);
      if (newEl) {
        newEl.classList.add('is-active');
        this.currentScreen = screenId;
        this.updateBottomNav(screenId);
      }
    }

    this.setActiveTab(screenId);

    if (!isSameScreen && document.getElementById(screenId)) {
      if (screenId === 'screen-home') this.renderHomeScreen();
      else if (screenId === 'screen-detail') this.renderDetailScreen();
      else if (screenId === 'screen-share') this.renderShareScreen();
      else if (screenId === 'screen-create') this.setupCreateScreen();
      else if (screenId === 'screen-edit') this.setupEditScreen();
      else if (screenId === 'screen-mypage') this.renderMypageScreen();
      console.log('Navigated to:', screenId);
    }
  },

  // Bind click events on recipe cards inside a container
  _bindRecipeCards(container) {
    const grid = container || document.getElementById('recipe-grid');
    if (!grid) return;

    grid.querySelectorAll('.recipe-card').forEach(card => {
      card.addEventListener('click', () => {
        window.currentDetailRecipeId = card.dataset.recipeId;
        this.navigate('screen-detail');
      });
    });

    grid.querySelectorAll('.recipe-card-like').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
      });
    });
  },

  // Render recipe cards into #recipe-grid and re-bind events
  _renderRecipeGrid(recipes) {
    const grid = document.getElementById('recipe-grid');
    if (!grid) return;
    grid.innerHTML = Recipe.renderList(recipes);
    this._bindRecipeCards(grid);
  },

  // Render Detail Screen
  async renderDetailScreen() {
    const recipeId = window.currentDetailRecipeId;
    if (!recipeId) {
      this.navigate('screen-home');
      return;
    }

    const { data: recipe, error } = await Recipe.getRecipe(recipeId);
    if (error || !recipe) {
      this.showToast('레시피를 찾을 수 없습니다');
      this.navigate('screen-home');
      return;
    }

    // 히어로 이미지
    const heroImage = document.getElementById('detail-hero-image');
    if (heroImage) {
      heroImage.src = recipe.imageUrl || 'assets/images/Hero Image Section.jpg';
      heroImage.alt = recipe.title;
    }

    // 카테고리 칩
    const categoryChips = document.getElementById('detail-category-chips');
    if (categoryChips) {
      categoryChips.innerHTML = recipe.category
        ? `<div class="detail-category-chip">${recipe.category}</div>`
        : '';
    }

    // 제목
    const title = document.getElementById('detail-title');
    if (title) title.textContent = recipe.title;

    // 날짜 (cookTime 필드 없음 → 등록일만 표시)
    const meta = document.getElementById('detail-meta');
    if (meta) {
      const createdDate = recipe.createdAt
        ? new Date(recipe.createdAt).toLocaleDateString('ko-KR', {
            year: 'numeric', month: '2-digit', day: '2-digit'
          }).replace(/\. /g, '.').replace(/\.$/, '')
        : '';
      meta.textContent = createdDate;
    }

    // 재료 목록
    const ingredientsContainer = document.getElementById('detail-ingredients');
    if (ingredientsContainer) {
      const ingredientsList = recipe.ingredients
        ? recipe.ingredients.split(',').map(s => s.trim()).filter(Boolean)
        : [];

      if (ingredientsList.length > 0) {
        ingredientsContainer.innerHTML = ingredientsList.map(ingredient => {
          const parts = ingredient.trim().split(/\s+/);
          const amount = parts.length > 1 ? parts[parts.length - 1] : '';
          const name = parts.length > 1 ? parts.slice(0, -1).join(' ') : ingredient;
          return `
            <div class="detail-ingredient-item">
              <input type="checkbox" class="detail-ingredient-checkbox" />
              <span class="detail-ingredient-text">${name}</span>
              <span class="detail-ingredient-amount">${amount}</span>
            </div>
          `;
        }).join('');
      } else {
        ingredientsContainer.innerHTML = '<p style="color:var(--color-text-muted);font-size:14px;">재료 정보가 없습니다.</p>';
      }
    }

    // 조리 단계
    const stepsContainer = document.getElementById('detail-steps');
    if (stepsContainer) {
      if (recipe.steps && recipe.steps.length > 0) {
        stepsContainer.innerHTML = recipe.steps.map((step, index) => `
          <div class="detail-step-card">
            <div class="detail-step-number">${index + 1}</div>
            <div class="detail-step-content">${step}</div>
          </div>
        `).join('');
      } else {
        stepsContainer.innerHTML = '<p style="color:var(--color-text-muted);font-size:14px;">조리 단계 정보가 없습니다.</p>';
      }
    }

    // 팁/메모
    const tipCard = document.getElementById('detail-tip-card');
    if (tipCard) {
      if (recipe.memo) {
        tipCard.innerHTML = `
          <div class="detail-tip-header">
            <svg class="detail-tip-icon" width="15" height="20" viewBox="0 0 15 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.5 20C6.95 20 6.47917 19.8042 6.0875 19.4125C5.69583 19.0208 5.5 18.55 5.5 18H9.5C9.5 18.55 9.30417 19.0208 8.9125 19.4125C8.52083 19.8042 8.05 20 7.5 20ZM3.5 17V15H11.5V17H3.5ZM3.75 14C2.6 13.3167 1.6875 12.4 1.0125 11.25C0.3375 10.1 0 8.85 0 7.5C0 5.41667 0.729167 3.64583 2.1875 2.1875C3.64583 0.729167 5.41667 0 7.5 0C9.58333 0 11.3542 0.729167 12.8125 2.1875C14.2708 3.64583 15 5.41667 15 7.5C15 8.85 14.6625 10.1 13.9875 11.25C13.3125 12.4 12.4 13.3167 11.25 14H3.75ZM4.35 12H10.65C11.4 11.4667 11.9792 10.8083 12.3875 10.025C12.7958 9.24167 13 8.4 13 7.5C13 5.96667 12.4667 4.66667 11.4 3.6C10.3333 2.53333 9.03333 2 7.5 2C5.96667 2 4.66667 2.53333 3.6 3.6C2.53333 4.66667 2 5.96667 2 7.5C2 8.4 2.20417 9.24167 2.6125 10.025C3.02083 10.8083 3.6 11.4667 4.35 12Z" fill="#D97706"/>
            </svg>
            <strong>셰프의 팁</strong>
          </div>
          <div class="detail-tip-content">${recipe.memo}</div>
        `;
        tipCard.classList.remove('empty');
      } else {
        tipCard.innerHTML = '';
        tipCard.classList.add('empty');
      }
    }

    // 소유자 확인 → 수정/삭제 버튼 표시 제어
    const isOwner = Auth.currentUser && Auth.currentUser.id === recipe.userId;
    const editBtn = document.querySelector('#screen-detail .detail-action-bar .btn-secondary');
    const deleteSection = document.querySelector('#screen-detail .detail-delete-section');
    if (editBtn) editBtn.style.display = isOwner ? '' : 'none';
    if (deleteSection) deleteSection.style.display = isOwner ? '' : 'none';
  },

  // Render Home Screen
  async renderHomeScreen() {
    const grid = document.getElementById('recipe-grid');
    if (!grid) return;

    // Show loading skeleton while fetching
    grid.innerHTML = Recipe.renderLoading();

    const { data: recipes, error } = await Recipe.getMyRecipes('all', '');

    if (error) {
      console.error('레시피 조회 실패:', error);
      this.showToast('레시피를 불러올 수 없습니다');
      grid.innerHTML = '<div class="recipe-error-state">레시피를 불러올 수 없습니다.<br>잠시 후 다시 시도해주세요.</div>';
      return;
    }

    this._renderRecipeGrid(recipes);

    // Reset chip to '전체' on home screen load
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('chip-active'));
    const allChip = document.querySelector('.chip[data-filter="all"]');
    if (allChip) allChip.classList.add('chip-active');

    // Setup search input (remove old listeners by cloning)
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.value = '';
      const fresh = searchInput.cloneNode(true);
      searchInput.parentNode.replaceChild(fresh, searchInput);

      let searchTimeout;
      fresh.addEventListener('input', async (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(async () => {
          const query = e.target.value;
          const activeChip = document.querySelector('.chip-active');
          const categoryMap = { all: 'all', korean: '한식', western: '양식', dessert: '디저트', simple: '간단요리' };
          const filter = categoryMap[activeChip?.dataset.filter] || 'all';

          const { data: filtered, error: searchErr } = await Recipe.getMyRecipes(filter, query);
          if (searchErr) { console.error('레시피 검색 실패:', searchErr); return; }
          this._renderRecipeGrid(filtered);
        }, 300);
      });
    }

    // Setup filter chips
    this.setupFilterChips();
  },

  // Setup Filter Chips
  setupFilterChips() {
    const chips = document.querySelectorAll('.chip');
    const categoryMap = { all: 'all', korean: '한식', western: '양식', dessert: '디저트', simple: '간단요리' };

    chips.forEach(chip => {
      chip.addEventListener('click', async (e) => {
        e.preventDefault();
        chips.forEach(c => c.classList.remove('chip-active'));
        chip.classList.add('chip-active');

        const filter = categoryMap[chip.dataset.filter] || 'all';
        const searchQuery = document.getElementById('search-input')?.value || '';

        const grid = document.getElementById('recipe-grid');
        if (grid) grid.innerHTML = Recipe.renderLoading();

        const { data: recipes, error } = await Recipe.getMyRecipes(filter, searchQuery);

        if (error) {
          console.error('레시피 필터 실패:', error);
          this.showToast('레시피를 불러올 수 없습니다');
          if (grid) grid.innerHTML = '<div class="recipe-error-state">레시피를 불러올 수 없습니다.</div>';
          return;
        }

        this._renderRecipeGrid(recipes);
      });
    });
  },

  // Go Back
  goBack() {
    const prevScreen = this.screenHistory.pop() || 'screen-home';
    this.navigate(prevScreen);
  },

  // Update Bottom Navigation Visibility
  updateBottomNav(screenId) {
    const bottomNav = document.getElementById('bottom-nav');
    if (SCREENS_WITH_NAV.includes(screenId)) {
      bottomNav.removeAttribute('hidden');
    } else {
      bottomNav.setAttribute('hidden', '');
    }
  },

  // Set Active Tab
  setActiveTab(screenId) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('is-active'));

    const activeTab = this.currentTab || '1';

    // data-tab이 일치하는 nav-item 활성화
    navItems.forEach(item => {
      if (item.dataset.tab === activeTab) {
        item.classList.add('is-active');
      }
    });
  },

  // Check Authentication State
  checkAuthState() {
    Auth.onAuthChange((event, session) => {
      if (event === 'INITIAL_SESSION') return;
      if (this._logoutInProgress) return;

      if (session) {
        // 로그인됨 — 인증 화면에 있으면 홈으로
        const authScreens = ['screen-onboarding', 'screen-login', 'screen-signup'];
        if (authScreens.includes(this.currentScreen)) {
          this.navigate('screen-home');
        }
      } else if (event === 'SIGNED_OUT') {
        // 세션 만료 — 보호 화면에 있으면 로그인으로
        if (PROTECTED_SCREENS.includes(this.currentScreen)) {
          this.showToast('세션이 만료되었습니다. 다시 로그인해주세요');
          this.screenHistory = [];
          this.navigate('screen-login');
        }
      }
    });
  },

  // Show Toast Message
  showToast(message, duration = 2000) {
    UI.showToast(message, duration);
  },

  // Open Delete Modal
  openDeleteModal(recipeId) {
    window.currentDeleteRecipeId = recipeId;
    UI.openDeleteModal(recipeId);
  },

  // Close Delete Modal
  closeDeleteModal() {
    window.currentDeleteRecipeId = null;
    UI.closeDeleteModal();
  },

  // Navigate to Edit Screen
  navigateToEdit() {
    if (window.currentDetailRecipeId) {
      this.navigate('screen-edit');
      // Reset modal callback
      window.editModalCallback = null;
    }
  },

  // Navigate to Share Screen
  navigateToShare() {
    if (window.currentDetailRecipeId) {
      this.navigate('screen-share');
    }
  },

  // Close Share Modal
  closeShareModal() {
    UI.closeShareModal();
  },

  // Render Share Screen
  async renderShareScreen() {
    const recipeId = window.currentDetailRecipeId;
    if (!recipeId) {
      this.navigate('screen-home');
      return;
    }

    const { data: recipe, error } = await Recipe.getRecipe(recipeId);
    if (error || !recipe) {
      this.showToast('레시피를 찾을 수 없습니다.');
      this.navigate('screen-home');
      return;
    }

    // modal-share 바텀시트에서도 동일한 recipeId를 참조할 수 있도록 설정
    window.currentShareRecipe = recipe;
    window.currentShareRecipeId = recipeId;

    const title = document.getElementById('share-recipe-title');
    const desc = document.getElementById('share-recipe-description');
    const img = document.getElementById('share-recipe-image');

    if (title) title.textContent = recipe.title || '';
    if (desc) desc.textContent = recipe.description || '';
    if (img) {
      img.src = recipe.imageUrl || 'assets/images/Hero Image Section.jpg';
      img.alt = recipe.title || '';
    }

    // 이미 공유된 레시피라면 상태 표시 업데이트
    const shareCard = document.getElementById('share-recipe-card');
    if (shareCard) {
      shareCard.dataset.isShared = recipe.isShared ? 'true' : 'false';
    }
  },

  // Setup Create Recipe Screen
  setupCreateScreen() {
    // Reset form
    const titleInput = document.getElementById('create-recipe-title');
    const descriptionInput = document.getElementById('create-recipe-description');
    const categorySelect = document.getElementById('create-recipe-category');
    const memoInput = document.getElementById('create-recipe-memo');
    const ingredientsContainer = document.getElementById('ingredients-create-container');
    const stepsContainer = document.getElementById('steps-create-container');
    const imagePreview = document.getElementById('image-create-preview');
    const imageOverlay = document.getElementById('image-upload-overlay');

    if (titleInput) titleInput.value = '';
    if (descriptionInput) descriptionInput.value = '';
    if (categorySelect) categorySelect.value = '';
    if (memoInput) memoInput.value = '';
    if (ingredientsContainer) ingredientsContainer.innerHTML = '';
    if (stepsContainer) stepsContainer.innerHTML = '';
    if (imagePreview) { imagePreview.src = ''; imagePreview.style.display = 'none'; }
    if (imageOverlay) imageOverlay.style.display = 'flex';

    // Add default empty rows
    this.addCreateIngredientRow();
    this.addCreateStep();

    // Image upload preview — clone to clear stale listeners from previous visits
    const imageInput = document.getElementById('image-input-create');
    if (imageInput) {
      const freshInput = imageInput.cloneNode(true);
      imageInput.parentNode.replaceChild(freshInput, imageInput);
      freshInput.value = '';

      freshInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          this.showToast('이미지 파일만 업로드할 수 있습니다');
          freshInput.value = '';
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          this.showToast('이미지 크기는 5MB 이하여야 합니다');
          freshInput.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (imagePreview) {
            imagePreview.src = ev.target.result;
            imagePreview.style.display = 'block';
          }
          if (imageOverlay) imageOverlay.style.display = 'none';
        };
        reader.readAsDataURL(file);
      });
    }
  },

  // Add Ingredient Row (Create screen)
  addCreateIngredientRow(name = '', amount = '') {
    const container = document.getElementById('ingredients-create-container');
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'ingredient-row';
    row.innerHTML = `
      <input type="text" class="form-input ingredient-name-input" placeholder="재료명" value="${name}" />
      <input type="text" class="form-input ingredient-amount-input" placeholder="분량" value="${amount}" />
      <button type="button" class="btn-remove-ingredient" onclick="this.closest('.ingredient-row').remove()">×</button>
    `;
    container.appendChild(row);
  },

  // Add Step (Create screen)
  addCreateStep(stepText = '') {
    const container = document.getElementById('steps-create-container');
    if (!container) return;
    const stepNumber = container.querySelectorAll('.step-edit-item').length + 1;
    const step = document.createElement('div');
    step.className = 'step-edit-item';
    step.innerHTML = `
      <div class="step-edit-badge">Step ${stepNumber}</div>
      <div class="step-edit-textarea-wrapper">
        <textarea class="form-textarea step-edit-textarea" placeholder="단계를 설명해주세요.">${stepText}</textarea>
        <button type="button" class="btn-remove-step" onclick="this.closest('.step-edit-item').remove()">×</button>
      </div>
    `;
    container.appendChild(step);
  },

  // Handle Create Recipe
  async handleCreateRecipe() {
    const title = document.getElementById('create-recipe-title')?.value.trim();
    const description = document.getElementById('create-recipe-description')?.value.trim() || '';
    const category = document.getElementById('create-recipe-category')?.value;
    const memo = document.getElementById('create-recipe-memo')?.value.trim() || '';

    const ingredientRows = document.querySelectorAll('#ingredients-create-container .ingredient-row');
    const ingredients = Array.from(ingredientRows)
      .map(row => {
        const name = row.querySelector('.ingredient-name-input')?.value.trim() || '';
        const amount = row.querySelector('.ingredient-amount-input')?.value.trim() || '';
        return name ? `${name} ${amount}`.trim() : null;
      })
      .filter(Boolean)
      .join(', ');

    const steps = Array.from(document.querySelectorAll('#steps-create-container .step-edit-textarea'))
      .map(t => t.value.trim())
      .filter(Boolean);

    if (!title) { this.showToast('레시피 제목을 입력해주세요'); return; }
    if (!ingredients) { this.showToast('재료를 입력해주세요'); return; }
    if (steps.length === 0) { this.showToast('조리 순서를 입력해주세요'); return; }

    const imageFile = document.getElementById('image-input-create')?.files?.[0] || null;

    const saveBtn = document.querySelector('#screen-create .btn-save');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = '저장 중...'; }

    const { error } = await Recipe.createRecipe(
      { title, description, category, ingredients, steps, memo },
      imageFile
    );

    if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '저장하기'; }

    if (error) {
      console.error('레시피 저장 실패:', error);
      const msg = error?.message || '저장에 실패했습니다';
      this.showToast(msg.length > 40 ? '저장에 실패했습니다' : msg);
      return;
    }

    UI.openSaveCompleteModal();
  },

  // Setup Edit Recipe Screen
  setupEditScreen() {
    const recipeId = window.currentDetailRecipeId;
    if (!recipeId) {
      this.navigate('screen-home');
      return;
    }

    // Load recipe data into edit form
    this.loadRecipeToEditForm(recipeId);

    // Setup image upload — clone to clear stale listeners
    const imageInput = document.getElementById('image-input-edit');
    const imagePreview = document.getElementById('image-edit-preview');

    if (imageInput) {
      const freshInput = imageInput.cloneNode(true);
      imageInput.parentNode.replaceChild(freshInput, imageInput);
      freshInput.value = '';

      freshInput.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
          this.showToast('이미지 파일만 업로드할 수 있습니다');
          freshInput.value = '';
          return;
        }
        if (file.size > 5 * 1024 * 1024) {
          this.showToast('이미지 크기는 5MB 이하여야 합니다');
          freshInput.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = (event) => {
          if (imagePreview) {
            imagePreview.src = event.target?.result;
            imagePreview.style.display = 'block';
          }
        };
        reader.readAsDataURL(file);
      });
    }
  },

  // Load Recipe Data to Edit Form
  async loadRecipeToEditForm(recipeId) {
    const { data: recipe, error } = await Recipe.getRecipe(recipeId);
    if (error || !recipe) {
      this.showToast('레시피를 불러올 수 없습니다');
      this.navigate('screen-home');
      return;
    }

    // 이미지 (imageUrl을 dataset에 보존해 두어 새 파일 미선택 시 기존 URL 유지)
    const imagePreview = document.getElementById('image-edit-preview');
    if (imagePreview) {
      imagePreview.src = recipe.imageUrl || '';
      imagePreview.dataset.imageUrl = recipe.imageUrl || '';
      imagePreview.dataset.imagePath = recipe.imagePath || '';
      if (recipe.imageUrl) imagePreview.style.display = 'block';
    }

    // 제목
    const titleInput = document.getElementById('edit-recipe-title');
    if (titleInput) titleInput.value = recipe.title || '';

    // 간단 설명
    const descriptionInput = document.getElementById('edit-recipe-description');
    if (descriptionInput) descriptionInput.value = recipe.description || '';

    // 카테고리
    const categorySelect = document.getElementById('edit-recipe-category');
    if (categorySelect) categorySelect.value = recipe.category || '';

    // Load ingredients
    const ingredientsContainer = document.getElementById('ingredients-container');
    if (ingredientsContainer) {
      ingredientsContainer.innerHTML = '';
      if (recipe.ingredients_list && Array.isArray(recipe.ingredients_list)) {
        recipe.ingredients_list.forEach(ingredient => {
          this.addIngredientRow(ingredient.name || '', ingredient.amount || '');
        });
      } else if (recipe.ingredients && typeof recipe.ingredients === 'string') {
        // Parse ingredients string: "재료1 분량, 재료2 분량, ..."
        const ingredientsList = recipe.ingredients.split(',').map(s => s.trim());
        ingredientsList.forEach(item => {
          // Try to split by space to separate name and amount
          const parts = item.trim().split(/\s+(?=[0-9])/);
          const name = parts[0] || '';
          const amount = parts.slice(1).join(' ') || '';
          this.addIngredientRow(name, amount);
        });
      } else {
        // Fallback: add one empty row
        this.addIngredientRow('', '');
      }
    }

    // Load cooking steps
    const stepsContainer = document.getElementById('steps-edit-container');
    if (stepsContainer) {
      stepsContainer.innerHTML = '';
      if (recipe.steps && Array.isArray(recipe.steps)) {
        recipe.steps.forEach((step, index) => {
          this.addEditStep(step, index + 1);
        });
      } else {
        // Fallback: add one empty step
        this.addEditStep('', 1);
      }
    }

    // Load memo
    const memoInput = document.getElementById('edit-recipe-memo');
    if (memoInput) {
      memoInput.value = recipe.memo || '';
    }
  },

  // Add Ingredient Row
  addIngredientRow(name = '', amount = '') {
    const container = document.getElementById('ingredients-container');
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'ingredient-row';
    row.innerHTML = `
      <input type="text" class="form-input ingredient-name-input" placeholder="재료명" value="${name}" />
      <input type="text" class="form-input ingredient-amount-input" placeholder="분량" value="${amount}" />
      <button type="button" class="btn-remove-ingredient" onclick="this.closest('.ingredient-row').remove()">×</button>
    `;

    container.appendChild(row);
  },

  // Add Edit Step
  addEditStep(stepText = '', stepNumber = null) {
    const container = document.getElementById('steps-edit-container');
    if (!container) return;

    if (!stepNumber) {
      stepNumber = container.querySelectorAll('.step-edit-item').length + 1;
    }

    const step = document.createElement('div');
    step.className = 'step-edit-item';
    step.innerHTML = `
      <div class="step-edit-badge">Step ${stepNumber}</div>
      <div class="step-edit-textarea-wrapper">
        <textarea class="form-textarea step-edit-textarea" placeholder="단계를 설명해주세요.">${stepText}</textarea>
        <button type="button" class="btn-remove-step" onclick="this.closest('.step-edit-item').remove()">×</button>
      </div>
    `;

    container.appendChild(step);
  },

  // Handle Edit Recipe
  async handleEditRecipe() {
    const recipeId = window.currentDetailRecipeId;
    if (!recipeId) { this.showToast('수정할 레시피를 찾을 수 없습니다'); return; }

    const title = document.getElementById('edit-recipe-title')?.value.trim();
    const description = document.getElementById('edit-recipe-description')?.value.trim() || '';
    const category = document.getElementById('edit-recipe-category')?.value || '';
    const memo = document.getElementById('edit-recipe-memo')?.value.trim() || '';

    const ingredientInputs = document.querySelectorAll('#ingredients-container .ingredient-row');
    const ingredients = Array.from(ingredientInputs)
      .map(row => {
        const name = row.querySelector('.ingredient-name-input')?.value.trim() || '';
        const amount = row.querySelector('.ingredient-amount-input')?.value.trim() || '';
        return name ? `${name} ${amount}`.trim() : null;
      })
      .filter(Boolean)
      .join(', ');

    const steps = Array.from(document.querySelectorAll('#steps-edit-container .step-edit-textarea'))
      .map(t => t.value.trim())
      .filter(Boolean);

    if (!title) { this.showToast('레시피 제목을 입력해주세요'); return; }
    if (!ingredients) { this.showToast('재료를 입력해주세요'); return; }
    if (steps.length === 0) { this.showToast('조리 순서를 입력해주세요'); return; }

    const imageFile = document.getElementById('image-input-edit')?.files?.[0] || null;
    const editPreview = document.getElementById('image-edit-preview');
    // dataset.imageUrl에 원본 URL 보존됨 (src는 미리보기로 data URL이 될 수 있음)
    const currentImageUrl = editPreview?.dataset.imageUrl || '';
    const currentImagePath = editPreview?.dataset.imagePath || '';

    const saveBtn = document.querySelector('#screen-edit .btn-save');
    if (saveBtn) { saveBtn.disabled = true; saveBtn.textContent = '저장 중...'; }

    const { error } = await Recipe.updateRecipe(
      recipeId,
      { title, description, category, ingredients, steps, memo, imageUrl: currentImageUrl, imagePath: currentImagePath },
      imageFile
    );

    if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = '수정 완료'; }

    if (error) {
      console.error('레시피 수정 실패:', error);
      this.showToast('수정에 실패했습니다');
      return;
    }

    window.editModalCallback = () => this.navigate('screen-detail');
    UI.openSaveCompleteModal();
  },

  // Render MyPage Screen
  async renderMypageScreen() {
    const { data: profile } = await Auth.getProfile();

    const nameEl = document.querySelector('#screen-mypage .profile-name');
    const emailEl = document.querySelector('#screen-mypage .profile-email');
    const avatarEl = document.querySelector('#screen-mypage #profile-avatar');

    if (nameEl) nameEl.textContent = profile?.nickname || '사용자';
    if (emailEl) emailEl.textContent = profile?.email || '';

    if (avatarEl && profile?.avatar_url) {
      avatarEl.innerHTML = `<img src="${profile.avatar_url}" alt="프로필 사진" style="width:100%;height:100%;object-fit:cover;border-radius:50%;" />`;
    }

    // 레시피 수 업데이트
    const { data: recipes } = await Recipe.getMyRecipes();
    const countEl = document.querySelector('#screen-mypage .stat-card:first-child .stat-number');
    const sharedEl = document.querySelector('#screen-mypage .stat-card:last-child .stat-number');
    if (countEl && recipes) countEl.textContent = recipes.length;
    if (sharedEl && recipes) sharedEl.textContent = recipes.filter(r => r.isShared).length;

    // 내 정보 모달 필드 사전 업데이트 (모달 열기 전에 준비)
    const myinfoName = document.getElementById('myinfo-name');
    const myinfoEmail = document.getElementById('myinfo-email');
    const myinfoRecipeCount = document.getElementById('myinfo-recipe-count');
    const myinfoSharedCount = document.getElementById('myinfo-shared-count');
    if (myinfoName) myinfoName.textContent = profile?.nickname || '사용자';
    if (myinfoEmail) myinfoEmail.textContent = profile?.email || '';
    if (myinfoRecipeCount && recipes) myinfoRecipeCount.textContent = recipes.length;
    if (myinfoSharedCount && recipes) myinfoSharedCount.textContent = recipes.filter(r => r.isShared).length;
  },

  // Handle Google Login (OAuth)
  async handleGoogleLogin() {
    const { error } = await Auth.signInWithGoogle();
    if (error) this.showToast('Google 로그인에 실패했습니다: ' + error.message);
  },

  // Handle Kakao Login (OAuth)
  async handleKakaoLogin() {
    const { error } = await Auth.signInWithKakao();
    if (error) this.showToast('Kakao 로그인에 실패했습니다: ' + error.message);
  },

  // Handle Logout
  async handleLogout() {
    this._logoutInProgress = true;
    const { error } = await Auth.signOut();
    this._logoutInProgress = false;
    if (error) { this.showToast('로그아웃에 실패했습니다'); return; }
    this.showToast('로그아웃되었습니다');
    this.screenHistory = [];
    this.navigate('screen-login');
  },

  // Open My Info Modal
  openMyInfoModal() {
    const modal = document.getElementById('modal-myinfo');
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  },

  // Close My Info Modal
  closeMyInfoModal() {
    const modal = document.getElementById('modal-myinfo');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  },

  // Open App Guide Modal
  openAppGuideModal() {
    const modal = document.getElementById('modal-appguide');
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  },

  // Close App Guide Modal
  closeAppGuideModal() {
    const modal = document.getElementById('modal-appguide');
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  },

  // Navigate to Shared Recipes
  navigateToSharedRecipes() {
    this.navigate('screen-home');
    this.showToast('공유한 레시피를 확인해보세요.');
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
