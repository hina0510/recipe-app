/* Recipe — Supabase CRUD */

const CATEGORIES = ['전체', '한식', '양식', '디저트', '간단요리', '일식', '중식'];

const Recipe = {
  // DB row → camelCase object
  _normalize(row) {
    if (!row) return null;
    let steps = [];
    try { steps = JSON.parse(row.steps || '[]'); } catch { steps = row.steps ? [row.steps] : []; }
    return {
      id:          row.id,
      userId:      row.user_id,
      title:       row.title || '',
      description: row.description || '',
      category:    row.category || '',
      ingredients: row.ingredients || '',
      steps,
      memo:        row.memo || '',
      imageUrl:    row.image_url || '',
      imagePath:   row.image_path || '',
      isShared:    row.is_shared || false,
      isSaved:     false,
      createdAt:   row.created_at,
      updatedAt:   row.updated_at
    };
  },

  // Upload image to Storage, return { publicUrl, storagePath } (or null)
  async _uploadImage(userId, file) {
    if (!file) return null;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storagePath = `${userId}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from('recipe-images').upload(storagePath, file);
    if (error) {
      console.error('이미지 업로드 실패:', error);
      if (typeof App !== 'undefined') App.showToast('사진 업로드에 실패했습니다');
      return null;
    }
    const { data } = supabase.storage.from('recipe-images').getPublicUrl(storagePath);
    return { publicUrl: data.publicUrl, storagePath };
  },

  // Delete image from Storage using stored path (preferred)
  async _deleteByPath(imagePath) {
    if (!imagePath) return;
    await supabase.storage.from('recipe-images').remove([imagePath]);
  },

  // Delete image from Storage by parsing URL (fallback for old records without image_path)
  async _deleteImage(imageUrl) {
    if (!imageUrl) return;
    try {
      const url = new URL(imageUrl);
      const pathParts = url.pathname.split('/recipe-images/');
      if (pathParts.length < 2) return;
      await supabase.storage.from('recipe-images').remove([pathParts[1]]);
    } catch { /* URL 파싱 실패 시 무시 */ }
  },

  // Get My Recipes (with optional category filter and search query)
  async getMyRecipes(filter = 'all', query = '') {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: [], error: null };

      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) return { data: null, error };

      let recipes = (data || []).map(r => this._normalize(r));

      if (filter && filter !== 'all' && filter !== '전체') {
        recipes = recipes.filter(r => r.category === filter);
      }

      if (query && query.trim()) {
        const q = query.toLowerCase();
        recipes = recipes.filter(r =>
          r.title.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.ingredients.toLowerCase().includes(q)
        );
      }

      return { data: recipes, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Get Single Recipe
  async getRecipe(id) {
    try {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('id', id)
        .single();

      if (error) return { data: null, error };
      return { data: this._normalize(data), error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Create Recipe
  async createRecipe(recipeData, imageFile = null) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: null, error: new Error('로그인이 필요합니다.') };

      const uploadResult = await this._uploadImage(user.id, imageFile);

      const row = {
        user_id:     user.id,
        title:       recipeData.title,
        description: recipeData.description || '',
        category:    recipeData.category || '',
        ingredients: recipeData.ingredients || '',
        steps:       JSON.stringify(Array.isArray(recipeData.steps) ? recipeData.steps : []),
        memo:        recipeData.memo || '',
        image_url:   uploadResult?.publicUrl || null,
        is_shared:   false
      };

      const { data, error } = await supabase
        .from('recipes')
        .insert(row)
        .select()
        .single();

      if (error) return { data: null, error };
      return { data: this._normalize(data), error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Update Recipe
  async updateRecipe(id, recipeData, imageFile = null) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: null, error: new Error('로그인이 필요합니다.') };

      let imageUrl = recipeData.imageUrl || null;
      let imagePath = recipeData.imagePath || null;

      if (imageFile) {
        if (imagePath) await this._deleteByPath(imagePath);
        else if (imageUrl) await this._deleteImage(imageUrl);
        const uploadResult = await this._uploadImage(user.id, imageFile);
        imageUrl = uploadResult?.publicUrl || null;
        imagePath = uploadResult?.storagePath || null;
      }

      const row = {
        title:       recipeData.title,
        description: recipeData.description || '',
        category:    recipeData.category || '',
        ingredients: recipeData.ingredients || '',
        steps:       JSON.stringify(Array.isArray(recipeData.steps) ? recipeData.steps : []),
        memo:        recipeData.memo || '',
        image_url:   imageUrl
      };

      const { data, error } = await supabase
        .from('recipes')
        .update(row)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single();

      if (error) return { data: null, error };
      return { data: this._normalize(data), error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Delete Recipe
  async deleteRecipe(id) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { error: new Error('로그인이 필요합니다.') };

      // Get image info before deleting
      const { data: recipe } = await supabase
        .from('recipes')
        .select('image_url, image_path')
        .eq('id', id)
        .eq('user_id', user.id)
        .single();

      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) return { error };

      // Delete image from storage
      if (recipe?.image_path) await this._deleteByPath(recipe.image_path);
      else if (recipe?.image_url) await this._deleteImage(recipe.image_url);

      return { error: null };
    } catch (error) {
      return { error };
    }
  },

  // Confirm Delete (called from delete modal)
  async confirmDelete(recipeId) {
    const { error } = await this.deleteRecipe(recipeId);

    UI.closeDeleteModal();

    if (error) {
      App.showToast('삭제에 실패했습니다');
      return;
    }

    App.showToast('레시피가 삭제되었습니다');
    setTimeout(() => App.navigate('screen-home'), 500);
  },

  // Mark Recipe as Shared (set is_shared = true)
  async markAsShared(id) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { error: new Error('로그인이 필요합니다.') };

      const { error } = await supabase
        .from('recipes')
        .update({ is_shared: true })
        .eq('id', id)
        .eq('user_id', user.id);

      return { error };
    } catch (error) {
      return { error };
    }
  },

  getCategories() {
    return CATEGORIES;
  },

  // Render Loading Skeleton
  renderLoading() {
    return `
      <div class="recipe-loading">
        <div class="recipe-loading-card"></div>
        <div class="recipe-loading-card"></div>
        <div class="recipe-loading-card"></div>
      </div>
    `;
  },

  // Render Recipe Card HTML
  renderCard(recipe) {
    const badgeHtml = recipe.isShared
      ? '<div class="recipe-card-badge shared">공유됨</div>'
      : '';

    const createdDate = recipe.createdAt
      ? new Date(recipe.createdAt).toLocaleDateString('ko-KR', {
          year: 'numeric', month: '2-digit', day: '2-digit'
        }).replace(/\./g, '').trim()
      : '';

    const imgSrc = recipe.imageUrl || 'assets/images/Hero Image Section.jpg';

    return `<div class="recipe-card" data-recipe-id="${recipe.id}">
      <div class="recipe-card-image">
        <img src="${imgSrc}" alt="${recipe.title}" loading="lazy">
        ${badgeHtml}
      </div>
      <div class="recipe-card-content">
        <div class="recipe-card-header">
          <h3 class="recipe-card-title">${recipe.title}</h3>
          <div class="recipe-card-like" data-recipe-id="${recipe.id}">♡</div>
        </div>
        <p class="recipe-card-description">${recipe.description}</p>
        <div class="recipe-card-footer">
          <span class="recipe-card-date">${createdDate}</span>
          ${recipe.category ? `<span class="recipe-card-category">${recipe.category}</span>` : ''}
        </div>
      </div>
    </div>`;
  },

  // Render Recipe List HTML
  renderList(recipes) {
    if (!recipes || recipes.length === 0) {
      return `
        <div class="recipe-empty-state">
          <div class="recipe-empty-icon">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M11 7H13V9H11V7ZM11 11H13V17H11V11ZM12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 20C7.59 20 4 16.41 4 12C4 7.59 7.59 4 12 4C16.41 4 20 7.59 20 12C20 16.41 16.41 20 12 20Z" fill="currentColor"/>
            </svg>
          </div>
          <p class="recipe-empty-title">아직 등록된 레시피가 없어요</p>
          <p class="recipe-empty-desc">첫 번째 레시피를 등록해보세요!</p>
        </div>
      `;
    }
    return recipes.map(r => this.renderCard(r)).join('');
  }
};
