/* Auth — Supabase Authentication */

const Auth = {
  currentUser: null,

  async signUp(name, email, password) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: name, name } }
      });
      if (error) return { data: null, error };
      this.currentUser = data.user;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signIn(email, password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { data: null, error };
      this.currentUser = data.user;
      return { data, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signInWithGoogle() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signInWithKakao() {
    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'kakao',
        options: { redirectTo: window.location.origin + window.location.pathname }
      });
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async signOut() {
    try {
      const { error } = await supabase.auth.signOut();
      this.currentUser = null;
      return { error };
    } catch (error) {
      return { error };
    }
  },

  getUser() {
    return this.currentUser;
  },

  async getSession() {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      return { session, error };
    } catch (error) {
      return { session: null, error };
    }
  },

  isLoggedIn() {
    return !!this.currentUser;
  },

  onAuthChange(callback) {
    supabase.auth.onAuthStateChange((event, session) => {
      this.currentUser = session?.user ?? null;
      callback(event, session);
    });
  },

  async getProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: null, error: new Error('로그인이 필요합니다.') };

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async updateProfile(profile) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: null, error: new Error('로그인이 필요합니다.') };

      const { data, error } = await supabase
        .from('profiles')
        .update(profile)
        .eq('id', user.id)
        .select()
        .single();
      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  },

  async updateAvatar(file) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { data: null, error: new Error('로그인이 필요합니다.') };

      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `avatars/${user.id}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from('recipe-images')
        .upload(storagePath, file, { upsert: true });

      if (uploadError) return { data: null, error: uploadError };

      const { data: urlData } = supabase.storage
        .from('recipe-images')
        .getPublicUrl(storagePath);

      const avatarUrl = urlData.publicUrl;

      const { data, error } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl })
        .eq('id', user.id)
        .select()
        .single();

      return { data, error };
    } catch (error) {
      return { data: null, error };
    }
  }
};
