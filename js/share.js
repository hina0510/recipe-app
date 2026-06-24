/* Share — Recipe Sharing */

const Share = {
  // Build public share URL using recipe id
  // URL 구조: {origin}{pathname}?recipe={id}
  // share_slug가 추가되면 ?r={slug} 형식으로 교체 가능
  buildShareUrl(recipeId) {
    const base = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, '/');
    return `${base}?recipe=${recipeId}`;
  },

  // Get recipe from window cache or fetch from DB
  async _getRecipe(recipeId) {
    if (window.currentShareRecipe?.id === recipeId) {
      return window.currentShareRecipe;
    }
    const { data } = await Recipe.getRecipe(recipeId);
    return data;
  },

  // Update is_shared = true in DB and sync window cache
  async _markShared(recipeId) {
    const { error } = await Recipe.markAsShared(recipeId);
    if (!error) {
      // 캐시 동기화
      if (window.currentShareRecipe?.id === recipeId) {
        window.currentShareRecipe.isShared = true;
      }
    }
    return error;
  },

  // Web Share API (기타 공유)
  async webShare(recipeId) {
    try {
      if (!navigator.share) {
        App.showToast('이 브라우저에서는 공유를 지원하지 않습니다.');
        return;
      }

      const recipe = await this._getRecipe(recipeId);
      if (!recipe) { App.showToast('레시피를 찾을 수 없습니다.'); return; }

      await navigator.share({
        title: recipe.title,
        text: recipe.description || '',
        url: this.buildShareUrl(recipeId)
      });

      // 사용자가 공유를 완료한 후에만 is_shared 업데이트
      await this._markShared(recipeId);
      App.showToast('공유했습니다!');
    } catch (error) {
      if (error.name !== 'AbortError') {
        App.showToast('공유에 실패했습니다.');
      }
    }
  },

  // Copy Link to Clipboard
  async copyLink(recipeId) {
    try {
      const url = this.buildShareUrl(recipeId);
      await navigator.clipboard.writeText(url);
      await this._markShared(recipeId);
      App.showToast('링크가 복사되었습니다!');
    } catch {
      App.showToast('링크 복사에 실패했습니다.');
    }
  },

  // Kakao Share
  async kakaoShare(recipeId) {
    // 진단용: 현재 도메인을 콘솔에 출력
    console.log('[Kakao Share] 현재 도메인(origin):', window.location.origin);
    console.log('[Kakao Share] 카카오 Developers > 앱 > 플랫폼 > Web > 사이트 도메인에 위 값이 등록되어 있어야 합니다.');

    if (typeof window.Kakao === 'undefined') {
      App.showToast('카카오 SDK 로딩에 실패했습니다.');
      return;
    }

    // SDK가 초기화되지 않은 경우 재시도
    if (!window.Kakao.isInitialized()) {
      try {
        window.Kakao.init('559521190aef547170de4a545b38bb51');
        console.log('[Kakao Share] SDK 재초기화 완료');
      } catch (e) {
        App.showToast('카카오 SDK 초기화에 실패했습니다.');
        return;
      }
    }

    const recipe = await this._getRecipe(recipeId);
    if (!recipe) { App.showToast('레시피를 찾을 수 없습니다.'); return; }

    const shareUrl = this.buildShareUrl(recipeId);

    if (!shareUrl.startsWith('http')) {
      App.showToast('카카오 공유는 http/https 환경에서만 동작합니다.');
      return;
    }

    try {
      if (recipe.imageUrl) {
        window.Kakao.Share.sendDefault({
          objectType: 'feed',
          content: {
            title: recipe.title,
            description: recipe.description || '나만의 레시피를 확인해보세요!',
            imageUrl: recipe.imageUrl,
            link: { mobileWebUrl: shareUrl, webUrl: shareUrl }
          },
          buttons: [
            { title: '레시피 보기', link: { mobileWebUrl: shareUrl, webUrl: shareUrl } }
          ]
        });
      } else {
        window.Kakao.Share.sendDefault({
          objectType: 'text',
          text: `[My Recipe Book] ${recipe.title}\n${recipe.description || '나만의 레시피를 확인해보세요!'}`,
          link: { mobileWebUrl: shareUrl, webUrl: shareUrl }
        });
      }

      await this._markShared(recipeId);
    } catch (err) {
      console.error('[Kakao Share] 오류:', err);
      App.showToast('카카오 공유에 실패했습니다.');
    }
  },

  // SMS Share (문자 메시지)
  async smsShare(recipeId) {
    try {
      const recipe = await this._getRecipe(recipeId);
      if (!recipe) { App.showToast('레시피를 찾을 수 없습니다.'); return; }

      const url = this.buildShareUrl(recipeId);
      const message = `[My Recipe Book] ${recipe.title}\n${url}`;

      // SMS 앱 열기 전에 is_shared 업데이트 (앱 이탈 이후 콜백 없음)
      await this._markShared(recipeId);

      window.location.href = `sms:?body=${encodeURIComponent(message)}`;
    } catch {
      App.showToast('문자 공유에 실패했습니다.');
    }
  }
};
