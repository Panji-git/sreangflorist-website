import { useState, useMemo, useEffect } from 'react';
import { AppContext } from './useApp';
import {
  ADMIN_WHATSAPP,
  FLOWER_OPTIONS,
  ACTIVE_ORDER_STATUSES,
  BOUQUET_MODELS,
  READY_PACKAGES,
  STORE_INFO,
  WRAP_OPTIONS,
} from '../data/mockData';
import { normalizePhone } from '../shared/utils/formatters';
import { runCircularThemeTransition } from '../shared/utils/themeTransition';
import { supabase } from '../src/lib/supabase';

function loadTheme() {
  try {
    return localStorage.getItem('sreang-theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [models, setModels] = useState(
    BOUQUET_MODELS.map((m) => ({ ...m, isAvailable: m.isAvailable ?? true }))
  );
  const [wraps, setWraps] = useState(
    WRAP_OPTIONS.map((w) => ({ ...w, isAvailable: w.isAvailable ?? true }))
  );
  const [packages, setPackages] = useState(
    READY_PACKAGES.map((p) => ({ ...p, isAvailable: p.isAvailable ?? true }))
  );
  const [flowers] = useState(FLOWER_OPTIONS);
  const [sizes, setSizes] = useState([]);
  const [promos, setPromos] = useState([]);
  const [storeSettings, setStoreSettings] = useState({
    ...STORE_INFO,
    whatsappNumber: ADMIN_WHATSAPP,
  });
  const [theme, setTheme] = useState(loadTheme);

  const updateStoreSettings = (updates) => {
    setStoreSettings((prev) => ({
      ...prev,
      ...updates,
    }));
  };

  const toggleModelAvailable = (modelId) => {
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId ? { ...m, isAvailable: !m.isAvailable } : m
      )
    );
  };

  const toggleWrapAvailable = (wrapId) => {
    setWraps((prev) =>
      prev.map((w) =>
        w.id === wrapId ? { ...w, isAvailable: !w.isAvailable } : w
      )
    );
  };

  const updatePackageImage = (pkgId, imageUrl) => {
    setPackages((prev) =>
      prev.map((p) => (p.id === pkgId ? { ...p, imageUrl } : p))
    );
  };

  const updatePackagePrice = (pkgId, price) => {
    setPackages((prev) =>
      prev.map((p) =>
        p.id === pkgId ? { ...p, price: Math.max(0, Number(price) || 0) } : p
      )
    );
  };

  const togglePackageAvailable = (pkgId) => {
    setPackages((prev) =>
      prev.map((p) =>
        p.id === pkgId ? { ...p, isAvailable: !p.isAvailable } : p
      )
    );
  };

  const updateModelImage = (modelId, imageUrl) => {
    setModels((prev) =>
      prev.map((m) => (m.id === modelId ? { ...m, imageUrl } : m))
    );
  };

  const updateModelPrice = (modelId, basePrice) => {
    setModels((prev) =>
      prev.map((m) =>
        m.id === modelId ? { ...m, basePrice: Math.max(0, Number(basePrice) || 0) } : m
      )
    );
  };

  const updateWrapImage = (wrapId, imageUrl) => {
    setWraps((prev) =>
      prev.map((w) => (w.id === wrapId ? { ...w, imageUrl } : w))
    );
  };

  const updateWrapPrice = (wrapId, priceDelta) => {
    setWraps((prev) =>
      prev.map((w) =>
        w.id === wrapId ? { ...w, priceDelta: Math.max(0, Number(priceDelta) || 0) } : w
      )
    );
  };

  const addPromo = (promoInput) => {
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
    setPromos((prev) => [newPromo, ...prev]);
    return newPromo;
  };

  const updatePromo = (promoId, updates) => {
    setPromos((prev) =>
      prev.map((p) =>
        p.id === promoId
          ? {
              ...p,
              ...updates,
              code: (updates.code ?? p.code).trim().toUpperCase(),
              discountValue: Math.max(
                0,
                Number(updates.discountValue ?? p.discountValue) || 0
              ),
              minOrder: Math.max(0, Number(updates.minOrder ?? p.minOrder) || 0),
            }
          : p
      )
    );
  };

  const deletePromo = (promoId) => {
    setPromos((prev) => prev.filter((p) => p.id !== promoId));
  };

  useEffect(() => {
    let active = true;
    async function loadSizes() {
      try {
        const { data, error } = await supabase
          .from('sizes')
          .select('id, label, name, price_delta, min_stems, max_stems, detail')
          .order('price_delta', { ascending: true });
        if (!error && Array.isArray(data) && active) {
          setSizes(
            data.map((row) => ({
              id: row.id,
              label: row.label,
              name: row.name,
              priceDelta: Number(row.price_delta) || 0,
              minStems: Number(row.min_stems) || 0,
              maxStems: row.max_stems != null ? Number(row.max_stems) : null,
              detail: row.detail || '',
            }))
          );
        }
      } catch {
        // ignore fetch error when backend is not connected
      }
    }
    loadSizes();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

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

  const login = ({ identifier, password }) => {
    const trimmed = identifier.trim().toLowerCase();
    const normalizedInputPhone = normalizePhone(identifier);

    const found = users.find((u) => {
      const matchUsername = u.username.toLowerCase() === trimmed;
      const matchEmail = u.email.toLowerCase() === trimmed;
      const matchPhone =
        normalizedInputPhone.length > 0 &&
        normalizePhone(u.phone) === normalizedInputPhone;
      return (matchUsername || matchEmail || matchPhone) && u.password === password;
    });

    if (!found) {
      return {
        ok: false,
        message: 'Username / No. HP / Email atau password tidak sesuai.',
      };
    }

    setUser(found);
    return { ok: true, user: found };
  };

  const simulateLogin = (role) => {
    const target = users.find((u) => u.role === role) || users[0];
    setUser(target);
    return target;
  };

  const register = ({ username, phone, email, password }) => {
    const cleanPhone = phone.startsWith('0') ? phone : `0${phone.replace(/^0+/, '')}`;
    const initials = username
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

    const newUser = {
      id: `cust-${Date.now()}`,
      username: username.trim(),
      phone: cleanPhone,
      email: email.trim().toLowerCase(),
      password,
      role: 'customer',
      initials: initials || 'CS',
    };

    setUsers((prev) => [...prev, newUser]);
    setUser(newUser);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setUser(null);
  };

  const updateUser = (userId, updates) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextUsername = (updates.username ?? u.username).trim();
        const initials = nextUsername
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() || '')
          .join('');

        return {
          ...u,
          username: nextUsername,
          phone: updates.phone ?? u.phone,
          email: (updates.email ?? u.email).trim().toLowerCase(),
          role: updates.role ?? u.role,
          password: updates.password?.trim() ? updates.password : u.password,
          initials: initials || u.initials,
        };
      })
    );

    if (user?.id === userId) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              username: (updates.username ?? prev.username).trim(),
              phone: updates.phone ?? prev.phone,
              email: (updates.email ?? prev.email).trim().toLowerCase(),
              role: updates.role ?? prev.role,
              password: updates.password?.trim() ? updates.password : prev.password,
            }
          : prev
      );
    }
  };

  const deleteUser = (userId) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    if (user?.id === userId) {
      setUser(null);
    }
  };

  const addOrder = (orderInput) => {
    const nextNumber = String(orders.length + 1).padStart(4, '0');
    const newOrder = {
      id: `SRG-${nextNumber}`,
      customerName: user?.username || orderInput.customerName || 'Pelanggan Tamu',
      customerPhone: user?.phone || orderInput.customerPhone || '081234567890',
      ...orderInput,
      status: 'Menunggu Konfirmasi',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
  };

  const customerOrders = useMemo(() => {
    if (user?.role === 'customer') {
      return orders.filter(
        (o) =>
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
    simulateLogin,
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
