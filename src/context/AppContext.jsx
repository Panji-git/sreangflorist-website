import { useState, useMemo, useEffect, useCallback } from 'react';
import { AppContext } from './useApp';
import { ACTIVE_ORDER_STATUSES } from '../shared/constants/orderConstants';
import { ADMIN_WHATSAPP, STORE_INFO } from '../shared/constants/storeConstants';
import { runCircularThemeTransition } from '../shared/utils/themeTransition';
import {
  createOrderInSupabase,
  createPromoInSupabase,
  createUserBySuperAdmin,
  deletePromoInSupabase,
  deleteTableRowInSupabase,
  deleteUserInSupabase,
  fetchAllInitialData,
  fetchUsersFromSupabase,
  insertTableRowInSupabase,
  loginWithSupabase,
  logoutWithSupabase,
  mapFlowerRow,
  mapKatalogRow,
  mapModelRow,
  mapPackageRow,
  mapSizeRow,
  mapWrapRow,
  registerWithSupabase,
  updateOrderStatusInSupabase,
  updatePromoInSupabase,
  updateStoreSettingsInSupabase,
  updateTableRowInSupabase,
  updateUserInSupabase,
  verifySessionWithSupabase,
} from '../services/supabaseDataService';

function loadTheme() {
  try {
    return localStorage.getItem('sreang-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function loadStoredUser() {
  try {
    const raw = localStorage.getItem('sreang-user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveStoredUser(nextUser, token) {
  try {
    if (nextUser) {
      localStorage.setItem('sreang-user', JSON.stringify(nextUser));
      if (token) {
        localStorage.setItem('sreang-token', token);
      }
    } else {
      localStorage.removeItem('sreang-user');
      localStorage.removeItem('sreang-token');
    }
  } catch {
    // ignore storage errors
  }
}

function loadStoredToken() {
  try {
    return localStorage.getItem('sreang-token') || null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(loadStoredUser);
  const [orders, setOrders] = useState([]);
  const [katalog, setKatalog] = useState([]);
  const [models, setModels] = useState([]);
  const [wraps, setWraps] = useState([]);
  const [packages, setPackages] = useState([]);
  const [flowers, setFlowers] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [promos, setPromos] = useState([]);
  const [storeSettings, setStoreSettings] = useState({
    ...STORE_INFO,
    whatsappNumber: ADMIN_WHATSAPP,
  });
  const [theme, setTheme] = useState(loadTheme);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const data = await fetchAllInitialData();
        if (!active) return;
        setKatalog(data.katalog);
        setModels(data.models);
        setWraps(data.wraps);
        setFlowers(data.flowers);
        setSizes(data.sizes);
        setPackages(data.packages);
        setPromos(data.promos);
        setOrders(data.orders);
        if (data.storeSettings) {
          setStoreSettings((prev) => ({ ...prev, ...data.storeSettings }));
        }
        const storedToken = loadStoredToken();
        if (storedToken) {
          const verifiedUser = await verifySessionWithSupabase(storedToken);
          if (!active) return;
          if (verifiedUser === null) {
            setUser(null);
            setUsers([]);
            saveStoredUser(null);
          } else if (verifiedUser) {
            setUser(verifiedUser);
            saveStoredUser(verifiedUser, storedToken);
          }
        }
      } catch {
        // ignore network errors on startup
      } finally {
        if (active) setIsLoadingInitial(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (user?.role !== 'super_admin') {
      return undefined;
    }
    fetchUsersFromSupabase(user.id).then((list) => {
      if (active) setUsers(list);
    });
    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const updateStoreSettings = async (updates) => {
    const next = { ...storeSettings, ...updates };
    setStoreSettings(next);
    await updateStoreSettingsInSupabase(next);
  };

  const addKatalog = async (input) => {
    const id =
      input.id?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') ||
      input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = {
      id,
      name: input.name.trim(),
      description: input.description?.trim() || '',
      image_url: input.imageUrl?.trim() || '',
      supports_ready_package: input.supportsReadyPackage ?? true,
      supports_custom: Boolean(input.supportsCustom),
      sort_order: Number(input.sortOrder) || 0,
      is_active: input.isActive ?? true,
    };
    const row = await insertTableRowInSupabase('katalog', payload);
    const mapped = mapKatalogRow(row || payload);
    setKatalog((prev) => [...prev, mapped]);
    return mapped;
  };

  const updateKatalog = async (katalogId, updates) => {
    setKatalog((prev) =>
      prev.map((k) => (k.id === katalogId ? { ...k, ...updates } : k))
    );
    const payload = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.supportsReadyPackage !== undefined) {
      payload.supports_ready_package = Boolean(updates.supportsReadyPackage);
    }
    if (updates.supportsCustom !== undefined) {
      payload.supports_custom = Boolean(updates.supportsCustom);
    }
    if (updates.sortOrder !== undefined) payload.sort_order = Number(updates.sortOrder) || 0;
    if (updates.isActive !== undefined) payload.is_active = Boolean(updates.isActive);
    await updateTableRowInSupabase('katalog', katalogId, payload);
  };

  const deleteKatalog = async (katalogId) => {
    setKatalog((prev) => prev.filter((k) => k.id !== katalogId));
    await deleteTableRowInSupabase('katalog', katalogId);
  };

  const toggleKatalogActive = async (katalogId) => {
    const target = katalog.find((k) => k.id === katalogId);
    const nextVal = target ? !target.isActive : true;
    await updateKatalog(katalogId, { isActive: nextVal });
  };

  const toggleModelAvailable = async (modelId) => {
    const target = models.find((m) => m.id === modelId);
    const prevVal = target ? target.isAvailable !== false : true;
    const nextVal = !prevVal;
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, isAvailable: nextVal } : m))
    );
    const ok = await updateTableRowInSupabase('bouquet_models', modelId, {
      is_available: nextVal,
    });
    if (!ok) {
      setModels((prev) =>
        prev.map((m) => (m.id === modelId ? { ...m, isAvailable: prevVal } : m))
      );
      showToast('Gagal memperbarui status model di database. Cek RLS Supabase.', 'error');
    }
  };

  const updateModelImage = async (modelId, imageUrl) => {
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, imageUrl } : m))
    );
    await updateTableRowInSupabase('bouquet_models', modelId, {
      image_url: imageUrl,
    });
  };

  const updateModelPrice = async (modelId, basePrice) => {
    const clean = Math.max(0, Number(basePrice) || 0);
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, basePrice: clean } : m))
    );
    await updateTableRowInSupabase('bouquet_models', modelId, {
      base_price: clean,
    });
  };

  const toggleWrapAvailable = async (wrapId) => {
    const target = wraps.find((w) => w.id === wrapId);
    const prevVal = target ? target.isAvailable !== false : true;
    const nextVal = !prevVal;
    setWraps((prev) =>
      prev.map((w) => (w.id === wrapId ? { ...w, isAvailable: nextVal } : w))
    );
    const ok = await updateTableRowInSupabase('wraps', wrapId, { is_available: nextVal });
    if (!ok) {
      setWraps((prev) =>
        prev.map((w) => (w.id === wrapId ? { ...w, isAvailable: prevVal } : w))
      );
      showToast('Gagal memperbarui status wrap di database. Cek RLS Supabase.', 'error');
    }
  };

  const updateWrapImage = async (wrapId, imageUrl) => {
    setWraps((prev) =>
      prev.map((w) => (w.id === wrapId ? { ...w, imageUrl } : w))
    );
    await updateTableRowInSupabase('wraps', wrapId, { image_url: imageUrl });
  };

  const updateWrapPrice = () => {
    // Wrap pricing is not used; kept as no-op for backward compatibility
  };

  const togglePackageAvailable = async (pkgId) => {
    const target = packages.find((p) => p.id === pkgId);
    const prevVal = target ? target.isAvailable !== false : true;
    const nextVal = !prevVal;
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, isAvailable: nextVal } : p))
    );
    const ok = await updateTableRowInSupabase('ready_packages', pkgId, {
      is_available: nextVal,
    });
    if (!ok) {
      setPackages((prev) =>
        prev.map((p) => (p.id === pkgId ? { ...p, isAvailable: prevVal } : p))
      );
      showToast('Gagal memperbarui status paket di database. Cek RLS Supabase.', 'error');
    }
  };

  const updatePackageImage = async (pkgId, imageUrl) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, imageUrl } : p))
    );
    await updateTableRowInSupabase('ready_packages', pkgId, {
      image_url: imageUrl,
    });
  };

  const updatePackagePrice = async (pkgId, price) => {
    const clean = Math.max(0, Number(price) || 0);
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, price: clean } : p))
    );
    await updateTableRowInSupabase('ready_packages', pkgId, { price: clean });
  };

  const addPackage = async (input) => {
    const id = input.id?.trim() || `pkg-${Date.now()}`;
    const payload = {
      id,
      catalog_id: input.catalogId || 'buket',
      name: input.name.trim(),
      style: input.style?.trim() || 'Cone Style',
      wrap_name: input.wrapName?.trim() || 'Cellophane Transparan',
      size_tier: input.sizeTier || 'M',
      jenis_bunga:
        Array.isArray(input.jenisBunga) && input.jenisBunga.length > 0
          ? input.jenisBunga
          : ['Mix Bebas'],
      price: Math.max(0, Number(input.price) || 0),
      description: input.description?.trim() || '',
      image_url: input.imageUrl?.trim() || '',
      is_available: input.isAvailable ?? true,
      is_favorite: Boolean(input.isFavorite),
    };
    const row = await insertTableRowInSupabase('ready_packages', payload);
    const mapped = mapPackageRow(row || payload);
    setPackages((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updatePackage = async (pkgId, updates) => {
    const previous = packages.find((p) => p.id === pkgId);
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, ...updates } : p))
    );
    const payload = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.style !== undefined) payload.style = updates.style.trim();
    if (updates.wrapName !== undefined) payload.wrap_name = updates.wrapName.trim();
    if (updates.sizeTier !== undefined) payload.size_tier = updates.sizeTier;
    if (updates.jenisBunga !== undefined) payload.jenis_bunga = updates.jenisBunga;
    if (updates.price !== undefined) payload.price = Math.max(0, Number(updates.price) || 0);
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
    if (updates.isFavorite !== undefined) payload.is_favorite = Boolean(updates.isFavorite);
    const ok = await updateTableRowInSupabase('ready_packages', pkgId, payload);
    if (!ok && previous) {
      setPackages((prev) => prev.map((p) => (p.id === pkgId ? previous : p)));
      showToast('Gagal menyimpan perubahan paket ke database. Cek RLS Supabase.', 'error');
    }
  };

  const deletePackage = async (pkgId) => {
    setPackages((prev) => prev.filter((p) => p.id !== pkgId));
    await deleteTableRowInSupabase('ready_packages', pkgId);
  };

  const togglePackageFavorite = async (pkgId) => {
    const target = packages.find((p) => p.id === pkgId);
    const nextVal = !(target?.isFavorite);
    await updatePackage(pkgId, { isFavorite: nextVal });
  };

  const addModel = async (input) => {
    const id =
      input.id?.trim() ||
      input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = {
      id,
      catalog_id: input.catalogId || 'buket',
      name: input.name.trim(),
      base_price: Math.max(0, Number(input.basePrice) || 0),
      description: input.description?.trim() || '',
      image_url: input.imageUrl?.trim() || '',
      is_available: input.isAvailable ?? true,
      is_favorite: Boolean(input.isFavorite),
    };
    const row = await insertTableRowInSupabase('bouquet_models', payload);
    const mapped = mapModelRow(row || payload);
    setModels((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateModel = async (modelId, updates) => {
    const previous = models.find((m) => m.id === modelId);
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, ...updates } : m))
    );
    const payload = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.basePrice !== undefined) payload.base_price = Math.max(0, Number(updates.basePrice) || 0);
    if (updates.description !== undefined) payload.description = updates.description;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
    if (updates.isFavorite !== undefined) payload.is_favorite = Boolean(updates.isFavorite);
    const ok = await updateTableRowInSupabase('bouquet_models', modelId, payload);
    if (!ok && previous) {
      setModels((prev) => prev.map((m) => (m.id === modelId ? previous : m)));
      showToast('Gagal menyimpan perubahan model ke database. Cek RLS Supabase.', 'error');
    }
  };

  const toggleModelFavorite = async (modelId) => {
    const target = models.find((m) => m.id === modelId);
    const nextVal = !(target?.isFavorite);
    await updateModel(modelId, { isFavorite: nextVal });
  };

  const deleteModel = async (modelId) => {
    setModels((prev) => prev.filter((m) => m.id !== modelId));
    await deleteTableRowInSupabase('bouquet_models', modelId);
  };

  const addWrap = async (input) => {
    const id =
      input.id?.trim() ||
      input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = {
      id,
      name: input.name.trim(),
      note: input.note?.trim() || '',
      image_url: input.imageUrl?.trim() || '',
      is_available: input.isAvailable ?? true,
    };
    const row = await insertTableRowInSupabase('wraps', payload);
    const mapped = mapWrapRow(row || payload);
    setWraps((prev) => [mapped, ...prev]);
    return mapped;
  };

  const updateWrap = async (wrapId, updates) => {
    const previous = wraps.find((w) => w.id === wrapId);
    setWraps((prev) =>
      prev.map((w) => (w.id === wrapId ? { ...w, ...updates } : w))
    );
    const payload = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.note !== undefined) payload.note = updates.note;
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
    const ok = await updateTableRowInSupabase('wraps', wrapId, payload);
    if (!ok && previous) {
      setWraps((prev) => prev.map((w) => (w.id === wrapId ? previous : w)));
      showToast('Gagal menyimpan perubahan wrap ke database. Cek RLS Supabase.', 'error');
    }
  };

  const deleteWrap = async (wrapId) => {
    setWraps((prev) => prev.filter((w) => w.id !== wrapId));
    await deleteTableRowInSupabase('wraps', wrapId);
  };

  const addFlower = async (input) => {
    const id =
      input.id?.trim() ||
      input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const payload = {
      id,
      name: input.name.trim(),
      price_per_stem: Math.max(0, Number(input.pricePerStem) || 0),
      image_url: input.imageUrl?.trim() || '',
      is_mix: Boolean(input.isMix),
      is_available: input.isAvailable ?? true,
    };
    const row = await insertTableRowInSupabase('flowers', payload);
    const mapped = mapFlowerRow(row || payload);
    setFlowers((prev) => [...prev, mapped]);
    return mapped;
  };

  const updateFlower = async (flowerId, updates) => {
    const previous = flowers.find((f) => f.id === flowerId);
    setFlowers((prev) =>
      prev.map((f) => (f.id === flowerId ? { ...f, ...updates } : f))
    );
    const payload = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.pricePerStem !== undefined) payload.price_per_stem = Math.max(0, Number(updates.pricePerStem) || 0);
    if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
    if (updates.isMix !== undefined) payload.is_mix = Boolean(updates.isMix);
    if (updates.isAvailable !== undefined) payload.is_available = updates.isAvailable;
    const ok = await updateTableRowInSupabase('flowers', flowerId, payload);
    if (!ok && previous) {
      setFlowers((prev) => prev.map((f) => (f.id === flowerId ? previous : f)));
      showToast('Gagal memperbarui status bunga di database. Cek RLS Supabase.', 'error');
    }
  };

  const deleteFlower = async (flowerId) => {
    setFlowers((prev) => prev.filter((f) => f.id !== flowerId));
    await deleteTableRowInSupabase('flowers', flowerId);
  };

  const addSize = async (input) => {
    const id = (input.id || input.label || '').trim().toUpperCase();
    const payload = {
      id,
      label: (input.label || id).trim().toUpperCase(),
      name: input.name.trim(),
      price_delta: Math.max(0, Number(input.priceDelta) || 0),
      min_stems: Math.max(0, Number(input.minStems) || 0),
      max_stems:
        input.maxStems !== '' && input.maxStems != null
          ? Math.max(0, Number(input.maxStems))
          : null,
      detail: input.detail?.trim() || '',
    };
    const row = await insertTableRowInSupabase('sizes', payload);
    const mapped = mapSizeRow(row || payload);
    setSizes((prev) => [...prev, mapped]);
    return mapped;
  };

  const updateSize = async (sizeId, updates) => {
    setSizes((prev) =>
      prev.map((s) => (s.id === sizeId ? { ...s, ...updates } : s))
    );
    const payload = {};
    if (updates.label !== undefined) payload.label = updates.label.trim().toUpperCase();
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.priceDelta !== undefined) payload.price_delta = Math.max(0, Number(updates.priceDelta) || 0);
    if (updates.minStems !== undefined) payload.min_stems = Math.max(0, Number(updates.minStems) || 0);
    if (updates.maxStems !== undefined) {
      payload.max_stems =
        updates.maxStems !== '' && updates.maxStems != null
          ? Math.max(0, Number(updates.maxStems))
          : null;
    }
    if (updates.detail !== undefined) payload.detail = updates.detail;
    await updateTableRowInSupabase('sizes', sizeId, payload);
  };

  const deleteSize = async (sizeId) => {
    setSizes((prev) => prev.filter((s) => s.id !== sizeId));
    await deleteTableRowInSupabase('sizes', sizeId);
  };

  const addPromo = async (promoInput) => {
    const newPromo = {
      id: `promo-${Date.now()}`,
      code: promoInput.code.trim().toUpperCase(),
      title: promoInput.title.trim(),
      description: promoInput.description?.trim() || '',
      discountType: promoInput.discountType,
      discountValue: Math.max(0, Number(promoInput.discountValue) || 0),
      minOrder: Math.max(0, Number(promoInput.minOrder) || 0),
      isActive: promoInput.isActive ?? true,
    };
    const saved = await createPromoInSupabase(newPromo);
    const finalPromo = saved || newPromo;
    setPromos((prev) => [finalPromo, ...prev]);
    return finalPromo;
  };

  const updatePromo = async (promoId, updates) => {
    const cleanUpdates = { ...updates };
    if (updates.code !== undefined) {
      cleanUpdates.code = updates.code.trim().toUpperCase();
    }
    if (updates.discountValue !== undefined) {
      cleanUpdates.discountValue = Math.max(0, Number(updates.discountValue) || 0);
    }
    if (updates.minOrder !== undefined) {
      cleanUpdates.minOrder = Math.max(0, Number(updates.minOrder) || 0);
    }
    setPromos((prev) =>
      prev.map((p) => (p.id === promoId ? { ...p, ...cleanUpdates } : p))
    );
    await updatePromoInSupabase(promoId, cleanUpdates);
  };

  const deletePromo = async (promoId) => {
    setPromos((prev) => prev.filter((p) => p.id !== promoId));
    await deletePromoInSupabase(promoId);
  };

  const toggleTheme = (e) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const applyTheme = () => {
      setTheme(nextTheme);
      document.documentElement.setAttribute('data-theme', nextTheme);
      try {
        localStorage.setItem('sreang-theme', nextTheme);
      } catch {
        // ignore storage errors
      }
    };

    runCircularThemeTransition(e, applyTheme);
  };

  const login = async ({ identifier, password }) => {
    const res = await loginWithSupabase({ identifier, password });
    if (res.ok && res.user) {
      setUser(res.user);
      saveStoredUser(res.user, res.sessionToken);
      showToast(`Selamat datang kembali, ${res.user.fullName || res.user.username}!`, 'success');
    } else {
      showToast(res.message || 'Login gagal.', 'error');
    }
    return res;
  };

  const register = async ({ fullName, username, phone, email, password }) => {
    const cleanFullName = (fullName || username || '').trim();
    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '');
    const cleanPhone = phone.startsWith('0') ? phone : `0${phone.replace(/^0+/, '')}`;
    const initials =
      cleanFullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'CS';

    const res = await registerWithSupabase({
      username: cleanUsername,
      fullName: cleanFullName,
      phone: cleanPhone,
      email: email.trim().toLowerCase(),
      password,
      initials,
    });

    if (res.ok && res.user) {
      setUser(res.user);
      saveStoredUser(res.user, res.sessionToken);
      showToast(`Akun ${res.user.fullName || res.user.username} berhasil dibuat!`, 'success');
    } else {
      showToast(res.message || 'Pendaftaran gagal.', 'error');
    }
    return res;
  };

  const logout = async () => {
    const token = loadStoredToken();
    try {
      await logoutWithSupabase(token);
    } catch {
      // ignore network error during logout cleanup
    } finally {
      setUser(null);
      setUsers([]);
      saveStoredUser(null);
      showToast('Anda berhasil keluar dari akun.', 'info');
    }
  };

  const createUser = async ({ fullName, username, phone, email, password, role }) => {
    const cleanFullName = (fullName || username || '').trim();
    const cleanUsername = username.trim().toLowerCase().replace(/\s+/g, '');
    const cleanPhone = phone.trim().startsWith('0')
      ? phone.trim()
      : `0${phone.trim().replace(/^0+/, '')}`;
    const initials =
      cleanFullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'CS';

    const res = await createUserBySuperAdmin({
      requesterId: user?.id,
      username: cleanUsername,
      fullName: cleanFullName,
      phone: cleanPhone,
      email: email.trim().toLowerCase(),
      password,
      role: role || 'customer',
      initials,
    });

    if (res.ok && res.user) {
      setUsers((prev) => [res.user, ...prev]);
      showToast(
        `Akun ${res.user.fullName || res.user.username} (${res.user.role}) berhasil dibuat.`,
        'success'
      );
    } else {
      showToast(res.message || 'Gagal membuat user baru.', 'error');
    }
    return res;
  };

  const updateUser = async (userId, updates) => {
    const current = users.find((u) => u.id === userId);
    const nextUsername = (updates.username ?? current?.username ?? '').trim().toLowerCase().replace(/\s+/g, '');
    const nextFullName = (updates.fullName ?? current?.fullName ?? nextUsername).trim();
    const initials =
      nextFullName
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') ||
      current?.initials ||
      'CS';

    const cleanUpdates = {
      username: nextUsername,
      fullName: nextFullName,
      phone: updates.phone ?? current?.phone,
      email: (updates.email ?? current?.email ?? '').trim().toLowerCase(),
      role: updates.role ?? current?.role,
      password: updates.password?.trim() || undefined,
      initials,
    };

    const res = await updateUserInSupabase(userId, cleanUpdates, user?.id);
    if (!res.ok) {
      showToast(res.message || 'Gagal memperbarui data user.', 'error');
      return res;
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...cleanUpdates } : u))
    );
    if (user?.id === userId) {
      const nextSelf = { ...user, ...cleanUpdates };
      setUser(nextSelf);
      saveStoredUser(nextSelf);
    }
    showToast(`Data user ${nextFullName} berhasil diperbarui.`, 'success');
    return res;
  };

  const deleteUser = async (userId) => {
    const res = await deleteUserInSupabase(userId, user?.id);
    if (!res.ok) {
      showToast(res.message || 'Gagal menghapus user.', 'error');
      return res;
    }
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (user?.id === userId) {
      setUser(null);
      saveStoredUser(null);
    }
    showToast('Akun user berhasil dihapus.', 'info');
    return res;
  };

  const addOrder = async (orderInput) => {
    const createdOrder = await createOrderInSupabase(orderInput, user?.id || null);
    setOrders((prev) => [createdOrder, ...prev]);
    return createdOrder;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    const previous = orders.find((o) => o.id === orderId);
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
    const ok = await updateOrderStatusInSupabase(orderId, newStatus);
    if (!ok && previous) {
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? previous : order))
      );
      showToast(
        'Gagal memperbarui status pesanan di database. Pastikan constraint status Supabase sudah diperbarui.',
        'error'
      );
      return false;
    }
    return true;
  };

  const updateOrder = async (orderId, updates) => {
    const previous = orders.find((o) => o.id === orderId);
    const nextMerged = previous
      ? {
          ...previous,
          ...updates,
          modelName: updates.style ?? previous.modelName,
          wrapName: updates.wrap ?? previous.wrapName,
          sizeLabel:
            updates.pricingMode === 'budget'
              ? 'Custom Budget'
              : `Size ${updates.size ?? previous.size ?? 'M'}`,
        }
      : null;

    if (nextMerged) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? nextMerged : o)));
    }

    const payload = {};
    if (updates.customerName !== undefined) payload.customer_name = updates.customerName.trim();
    if (updates.customerPhone !== undefined) payload.customer_phone = updates.customerPhone.trim();
    if (updates.style !== undefined) payload.style = updates.style.trim();
    if (updates.wrap !== undefined) payload.wrap = updates.wrap.trim();
    if (updates.size !== undefined) payload.size = updates.size;
    if (updates.totalPrice !== undefined) {
      const cleanTotal = Math.max(0, Number(updates.totalPrice) || 0);
      payload.total_price = cleanTotal;
      payload.subtotal = cleanTotal;
    }
    if (updates.pickupDate !== undefined) payload.pickup_date = updates.pickupDate;
    if (updates.pickupTime !== undefined) payload.pickup_time = updates.pickupTime;
    if (updates.notes !== undefined) payload.notes = updates.notes;
    if (updates.status !== undefined) payload.status = updates.status;

    const ok = await updateTableRowInSupabase('orders', orderId, payload);
    if (!ok && previous) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? previous : o)));
      showToast('Gagal memperbarui pesanan di database. Cek RLS Supabase.', 'error');
      return false;
    }
    return true;
  };

  const deleteOrder = async (orderId) => {
    const previous = orders;
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    const ok = await deleteTableRowInSupabase('orders', orderId);
    if (!ok) {
      setOrders(previous);
      showToast('Gagal menghapus pesanan dari database. Cek RLS Supabase.', 'error');
      return false;
    }
    return true;
  };

  const customerOrders = useMemo(() => {
    if (user?.role === 'customer') {
      return orders.filter(
        (o) =>
          o.userId === user.id ||
          o.customerPhone === user.phone ||
          o.customerName.toLowerCase() === (user.fullName || user.username).toLowerCase() ||
          o.customerName.toLowerCase() === user.username.toLowerCase()
      );
    }
    return orders.filter((o) => o.customerName === 'Pelanggan Tamu');
  }, [orders, user]);

  const activeCartCount = useMemo(
    () =>
      customerOrders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [customerOrders]
  );

  const activeAdminCount = useMemo(
    () => orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length,
    [orders]
  );

  const findOrderByNumber = (orderNumber) => {
    const q = orderNumber.trim().toLowerCase();
    if (!q) return null;
    return orders.find((o) => o.id.toLowerCase() === q) || null;
  };

  const value = {
    user,
    users,
    orders,
    katalog,
    models,
    wraps,
    packages,
    flowers,
    sizes,
    promos,
    storeSettings,
    customerOrders,
    activeCartCount,
    activeAdminCount,
    isLoadingInitial,
    toasts,
    showToast,
    dismissToast,
    theme,
    toggleTheme,
    login,
    register,
    logout,
    createUser,
    updateUser,
    deleteUser,
    addKatalog,
    updateKatalog,
    deleteKatalog,
    toggleKatalogActive,
    updateModelImage,
    updateModelPrice,
    toggleModelAvailable,
    toggleModelFavorite,
    addModel,
    updateModel,
    deleteModel,
    updateWrapImage,
    updateWrapPrice,
    toggleWrapAvailable,
    addWrap,
    updateWrap,
    deleteWrap,
    updatePackageImage,
    updatePackagePrice,
    togglePackageAvailable,
    togglePackageFavorite,
    addPackage,
    updatePackage,
    deletePackage,
    addFlower,
    updateFlower,
    deleteFlower,
    addSize,
    updateSize,
    deleteSize,
    addPromo,
    updatePromo,
    deletePromo,
    updateStoreSettings,
    findOrderByNumber,
    addOrder,
    updateOrderStatus,
    updateOrder,
    deleteOrder,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
