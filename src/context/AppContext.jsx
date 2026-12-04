import { useState, useMemo, useEffect } from 'react';
import { AppContext } from './useApp';
import {
  ADMIN_WHATSAPP,
  ACTIVE_ORDER_STATUSES,
  STORE_INFO,
} from '../data/mockData';
import { runCircularThemeTransition } from '../shared/utils/themeTransition';
import {
  createOrderInSupabase,
  createPromoInSupabase,
  deletePromoInSupabase,
  deleteUserInSupabase,
  fetchAllInitialData,
  fetchUsersFromSupabase,
  loginWithSupabase,
  logoutWithSupabase,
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

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const data = await fetchAllInitialData();
        if (!active) return;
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
    fetchUsersFromSupabase().then((list) => {
      if (active) setUsers(list);
    });
    return () => {
      active = false;
    };
  }, [user?.role]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const updateStoreSettings = async (updates) => {
    const next = { ...storeSettings, ...updates };
    setStoreSettings(next);
    await updateStoreSettingsInSupabase(next);
  };

  const toggleModelAvailable = async (modelId) => {
    const target = models.find((m) => m.id === modelId);
    const nextVal = target ? !target.isAvailable : true;
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, isAvailable: nextVal } : m))
    );
    await updateTableRowInSupabase('bouquet_models', modelId, {
      is_available: nextVal,
    });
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
    const nextVal = target ? !target.isAvailable : true;
    setWraps((prev) =>
      prev.map((w) => (w.id === wrapId ? { ...w, isAvailable: nextVal } : w))
    );
    await updateTableRowInSupabase('wraps', wrapId, { is_available: nextVal });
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
    const nextVal = target ? !target.isAvailable : true;
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, isAvailable: nextVal } : p))
    );
    await updateTableRowInSupabase('ready_packages', pkgId, {
      is_available: nextVal,
    });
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
    }
    return res;
  };

  const register = async ({ username, phone, email, password }) => {
    const cleanPhone = phone.startsWith('0') ? phone : `0${phone.replace(/^0+/, '')}`;
    const initials =
      username
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'CS';

    const res = await registerWithSupabase({
      username: username.trim(),
      phone: cleanPhone,
      email: email.trim().toLowerCase(),
      password,
      initials,
    });

    if (res.ok && res.user) {
      setUser(res.user);
      saveStoredUser(res.user, res.sessionToken);
    }
    return res;
  };

  const logout = async () => {
    const token = loadStoredToken();
    setUser(null);
    setUsers([]);
    saveStoredUser(null);
    try {
      await logoutWithSupabase(token);
    } catch {
      // ignore network error during logout cleanup
    }
  };

  const updateUser = async (userId, updates) => {
    const current = users.find((u) => u.id === userId);
    const nextUsername = (updates.username ?? current?.username ?? '').trim();
    const initials =
      nextUsername
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') ||
      current?.initials ||
      'CS';

    const cleanUpdates = {
      username: nextUsername,
      phone: updates.phone ?? current?.phone,
      email: (updates.email ?? current?.email ?? '').trim().toLowerCase(),
      role: updates.role ?? current?.role,
      password: updates.password?.trim() || undefined,
      initials,
    };

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, ...cleanUpdates } : u))
    );
    if (user?.id === userId) {
      const nextSelf = { ...user, ...cleanUpdates };
      setUser(nextSelf);
      saveStoredUser(nextSelf);
    }
    await updateUserInSupabase(userId, cleanUpdates);
  };

  const deleteUser = async (userId) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (user?.id === userId) {
      setUser(null);
      saveStoredUser(null);
    }
    await deleteUserInSupabase(userId);
  };

  const addOrder = async (orderInput) => {
    const createdOrder = await createOrderInSupabase(orderInput, user?.id || null);
    setOrders((prev) => [createdOrder, ...prev]);
    return createdOrder;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
    await updateOrderStatusInSupabase(orderId, newStatus);
  };

  const customerOrders = useMemo(() => {
    if (user?.role === 'customer') {
      return orders.filter(
        (o) =>
          o.userId === user.id ||
          o.customerPhone === user.phone ||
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
    theme,
    toggleTheme,
    login,
    register,
    logout,
    updateUser,
    deleteUser,
    updateModelImage,
    updateModelPrice,
    toggleModelAvailable,
    updateWrapImage,
    updateWrapPrice,
    toggleWrapAvailable,
    updatePackageImage,
    updatePackagePrice,
    togglePackageAvailable,
    addPromo,
    updatePromo,
    deletePromo,
    updateStoreSettings,
    findOrderByNumber,
    addOrder,
    updateOrderStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
