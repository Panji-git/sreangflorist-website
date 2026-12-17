import { supabase } from '../src/lib/supabase';

export function mapKatalogRow(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || '',
    imageUrl: row.image_url || '',
    supportsReadyPackage: row.supports_ready_package !== false,
    supportsCustom: Boolean(row.supports_custom),
    sortOrder: Number(row.sort_order) || 0,
    isActive: row.is_active !== false,
  };
}

export function mapModelRow(row) {
  return {
    id: row.id,
    catalogId: row.catalog_id || 'buket',
    name: row.name,
    basePrice: Number(row.base_price) || 0,
    description: row.description || '',
    imageUrl: row.image_url || '',
    popular: Boolean(row.is_popular),
    isFavorite: Boolean(row.is_favorite),
    totalSold: Number(row.total_terjual) || 0,
    isAvailable: row.is_available !== false,
  };
}

export function mapWrapRow(row) {
  return {
    id: row.id,
    name: row.name,
    imageUrl: row.image_url || '',
    note: row.note || '',
    isAvailable: row.is_available !== false,
  };
}

export function mapFlowerRow(row) {
  return {
    id: row.id,
    name: row.name,
    pricePerStem: Number(row.price_per_stem) || 0,
    imageUrl: row.image_url || '',
    isMix: Boolean(row.is_mix),
    isAvailable: row.is_available !== false,
  };
}

export function mapSizeRow(row) {
  return {
    id: row.id,
    label: row.label,
    name: row.name,
    priceDelta: Number(row.price_delta) || 0,
    minStems: Number(row.min_stems) || 0,
    maxStems: row.max_stems != null ? Number(row.max_stems) : null,
    detail: row.detail || '',
  };
}

export function mapPackageRow(row) {
  return {
    id: row.id,
    catalogId: row.catalog_id || 'buket',
    name: row.name,
    style: row.style,
    wrapName: row.wrap_name,
    sizeTier: row.size_tier,
    jenisBunga: Array.isArray(row.jenis_bunga) ? row.jenis_bunga : ['Mix Bebas'],
    price: Number(row.price) || 0,
    description: row.description || '',
    imageUrl: row.image_url || '',
    popular: Boolean(row.is_popular),
    isFavorite: Boolean(row.is_favorite),
    totalSold: Number(row.total_terjual) || 0,
    isAvailable: row.is_available !== false,
  };
}

export function mapPromoRow(row) {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    description: row.description || '',
    discountType: row.discount_type,
    discountValue: Number(row.discount_value) || 0,
    minOrder: Number(row.min_order) || 0,
    isActive: row.is_active !== false,
  };
}

export function mapOrderRow(row) {
  const flowerNames = Array.isArray(row.jenis_bunga) ? row.jenis_bunga : ['Mix Bebas'];
  const selectedFlowers = Array.isArray(row.order_flowers)
    ? row.order_flowers.map((f) => ({
      id: f.flower_id,
      name: f.flower_name,
      qty: Number(f.quantity) || 1,
      pricePerStem: Number(f.price_per_stem) || 0,
      subtotal: Number(f.subtotal) || 0,
    }))
    : [];
  const flowersSummary =
    selectedFlowers.length > 0
      ? selectedFlowers
        .map((f) =>
          f.id === 'mix-bebas' || f.name?.toLowerCase().includes('mix bebas')
            ? f.name
            : `${f.name} (${f.qty}x)`
        )
        .join(', ')
      : flowerNames.join(', ');

  return {
    id: row.id,
    userId: row.user_id || null,
    catalogId: row.catalog_id || 'buket',
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    style: row.style,
    wrap: row.wrap,
    size: row.size,
    jenis_bunga: flowerNames,
    modelId: (row.style || '').toLowerCase().replace(/\s+/g, '-'),
    modelName: row.style,
    wrapId: (row.wrap || '').toLowerCase().replace(/\s+/g, '-'),
    wrapName: row.wrap,
    flowersSummary,
    pricingMode: row.pricing_mode,
    sizeId: row.size,
    sizeLabel: row.pricing_mode === 'budget' ? 'Custom Budget' : `Size ${row.size || 'M'}`,
    customBudget: row.custom_budget != null ? Number(row.custom_budget) : null,
    subtotal: Number(row.subtotal) || 0,
    promoCode: row.promo_code || null,
    discountAmount: Number(row.discount_amount) || 0,
    totalPrice: Number(row.total_price) || 0,
    pickupDate: row.pickup_date,
    pickupTime: row.pickup_time,
    notes: row.notes || '',
    status: row.status,
    createdAt: row.created_at,
    selectedFlowers,
  };
}

export async function fetchAllInitialData() {
  const [
    katalogRes,
    modelsRpc,
    modelsFallback,
    wrapsRes,
    flowersRes,
    sizesRes,
    packagesRpc,
    packagesFallback,
    promosRes,
    settingsRes,
    ordersRes,
  ] = await Promise.all([
    supabase
      .from('katalog')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('name', { ascending: true }),
    supabase.rpc('get_bouquet_models_with_sales', { p_catalog_id: 'buket' }),
    supabase.from('bouquet_models').select('*').order('name', { ascending: true }),
    supabase.from('wraps').select('*').order('name', { ascending: true }),
    supabase
      .from('flowers')
      .select('*')
      .order('is_mix', { ascending: false })
      .order('name', { ascending: true }),
    supabase.from('sizes').select('*').order('price_delta', { ascending: true }),
    supabase.rpc('get_ready_packages_with_sales', { p_catalog_id: 'buket' }),
    supabase.from('ready_packages').select('*').order('price', { ascending: true }),
    supabase.from('promos').select('*').order('created_at', { ascending: false }),
    supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    supabase
      .from('orders')
      .select('*, order_flowers(*)')
      .order('created_at', { ascending: false }),
  ]);

  const modelSalesMap = new Map(
    (!modelsRpc.error && Array.isArray(modelsRpc.data) ? modelsRpc.data : []).map((r) => [
      r.id,
      r,
    ])
  );
  const rawModels = (modelsFallback.data || []).map((row) => ({
    ...row,
    ...(modelSalesMap.get(row.id) || {}),
    is_favorite: row.is_favorite,
  }));

  const pkgSalesMap = new Map(
    (!packagesRpc.error && Array.isArray(packagesRpc.data) ? packagesRpc.data : []).map((r) => [
      r.id,
      r,
    ])
  );
  const rawPackages = (packagesFallback.data || []).map((row) => ({
    ...row,
    ...(pkgSalesMap.get(row.id) || {}),
    is_favorite: row.is_favorite,
  }));

  return {
    katalog: (katalogRes.data || []).map(mapKatalogRow),
    models: rawModels.map(mapModelRow),
    wraps: (wrapsRes.data || []).map(mapWrapRow),
    flowers: (flowersRes.data || []).map(mapFlowerRow),
    sizes: (sizesRes.data || []).map(mapSizeRow),
    packages: rawPackages.map(mapPackageRow),
    promos: (promosRes.data || []).map(mapPromoRow),
    storeSettings: settingsRes.data
      ? {
        name: settingsRes.data.name,
        tagline: settingsRes.data.tagline || '',
        address: settingsRes.data.address,
        hours: settingsRes.data.hours || '',
        whatsappNumber: settingsRes.data.whatsapp_number,
        whatsappDisplay: settingsRes.data.whatsapp_display || '',
        instagramHandle: settingsRes.data.instagram_handle || '@sreang.florist',
        instagramUrl:
          settingsRes.data.instagram_url || 'https://www.instagram.com/sreang.florist/',
        tiktokHandle: settingsRes.data.tiktok_handle || '@sreang.florist',
        tiktokUrl:
          settingsRes.data.tiktok_url || 'https://www.tiktok.com/@sreang.florist',
        mapsUrl: settingsRes.data.maps_url || '',
      }
      : null,
    orders: (ordersRes.data || []).map(mapOrderRow),
  };
}

export function mapUserRow(row) {
  if (!row) return null;
  return {
    ...row,
    fullName: row.full_name || row.fullName || row.username || '',
  };
}

export async function fetchUsersFromSupabase(requesterId) {
  if (requesterId) {
    const rpcRes = await supabase.rpc('get_users_for_super_admin', {
      p_requester_id: requesterId,
    });
    if (!rpcRes.error && Array.isArray(rpcRes.data)) {
      return rpcRes.data.map(mapUserRow);
    }
  }
  const { data, error } = await supabase
    .from('users')
    .select('id, username, full_name, email, phone, role, initials, created_at')
    .order('created_at', { ascending: false });
  if (error || !Array.isArray(data)) return [];
  return data.map(mapUserRow);
}

export async function loginWithSupabase({ identifier, password }) {
  const { data, error } = await supabase.rpc('login_user', {
    p_identifier: identifier,
    p_password: password,
  });
  if (error) {
    return { ok: false, message: error.message || 'Gagal melakukan login.' };
  }
  const userRow = Array.isArray(data) ? data[0] : data;
  if (!userRow) {
    return {
      ok: false,
      message: 'Username / No. HP / Email atau password tidak sesuai.',
    };
  }
  const { session_token: sessionToken, ...user } = userRow;
  return { ok: true, user: mapUserRow(user), sessionToken: sessionToken || null };
}

export async function registerWithSupabase({
  username,
  fullName,
  phone,
  email,
  password,
  initials,
}) {
  const { data, error } = await supabase.rpc('register_user', {
    p_username: username,
    p_full_name: fullName || username,
    p_email: email,
    p_phone: phone,
    p_password: password,
    p_initials: initials,
  });
  if (error) {
    return {
      ok: false,
      message: error.message?.includes('unique')
        ? 'Username, Email, atau No. HP sudah terdaftar.'
        : error.message || 'Pendaftaran gagal.',
    };
  }
  const userRow = Array.isArray(data) ? data[0] : data;
  if (!userRow) {
    return { ok: false, message: 'Pendaftaran gagal.' };
  }
  const { session_token: sessionToken, ...user } = userRow;
  return { ok: true, user: mapUserRow(user), sessionToken: sessionToken || null };
}

export async function verifySessionWithSupabase(token) {
  if (!token) return null;
  const { data, error } = await supabase.rpc('verify_session', {
    p_token: token,
  });
  if (error) return undefined; // RPC not installed or network error
  const userRow = Array.isArray(data) ? data[0] : data;
  return userRow ? mapUserRow(userRow) : null;
}

export async function logoutWithSupabase(token) {
  if (!token) return;
  await supabase.rpc('logout_user', { p_token: token });
}

export async function createOrderInSupabase(orderInput, userId) {
  const { data, error } = await supabase.rpc('create_sreang_order', {
    p_user_id: userId || null,
    p_catalog_id: orderInput.catalogId || 'buket',
    p_customer_name: orderInput.customerName,
    p_customer_phone: orderInput.customerPhone,
    p_style: orderInput.style || orderInput.modelName,
    p_wrap: orderInput.wrap || orderInput.wrapName,
    p_size: orderInput.size ?? orderInput.sizeId ?? null,
    p_jenis_bunga: Array.isArray(orderInput.jenis_bunga)
      ? orderInput.jenis_bunga
      : ['Mix Bebas'],
    p_pricing_mode: orderInput.pricingMode || 'standard',
    p_custom_budget: orderInput.customBudget ?? null,
    p_subtotal: Number(orderInput.subtotal) || 0,
    p_promo_code: orderInput.promoCode || null,
    p_discount_amount: Number(orderInput.discountAmount) || 0,
    p_total_price: Number(orderInput.totalPrice) || 0,
    p_pickup_date: orderInput.pickupDate,
    p_pickup_time: orderInput.pickupTime,
    p_notes: orderInput.notes || '',
    p_flowers: orderInput.selectedFlowers || [],
  });
  if (error || !data) {
    throw new Error(error?.message || 'Gagal menyimpan pesanan ke database.');
  }
  return mapOrderRow({
    ...data,
    order_flowers: (orderInput.selectedFlowers || []).map((f) => ({
      flower_id: f.id,
      flower_name: f.name,
      quantity: f.qty,
      price_per_stem: f.pricePerStem,
      subtotal: f.subtotal,
    })),
  });
}

export async function updateOrderStatusInSupabase(orderId, status) {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select()
    .maybeSingle();

  if (error || !data) {
    console.error(
      `[Supabase UPDATE orders status] Gagal update id=${orderId} status=${status}:`,
      error || '0 rows updated'
    );
    return false;
  }
  return true;
}

export async function updateTableRowInSupabase(table, id, payload) {
  const { data, error } = await supabase
    .from(table)
    .update(payload)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error || !data) {
    console.error(
      `[Supabase UPDATE ${table}] Gagal update id=${id}:`,
      error || '0 rows updated (periksa policy RLS UPDATE di Supabase)'
    );
    return false;
  }
  return true;
}

export async function insertTableRowInSupabase(table, payload) {
  const { data, error } = await supabase
    .from(table)
    .insert(payload)
    .select()
    .single();
  return error ? null : data;
}

export async function deleteTableRowInSupabase(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  return !error;
}

export async function uploadProductImageToSupabase(file, folder = 'general') {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from('product-images')
    .upload(filePath, file, { upsert: true });

  if (!error) {
    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);
    if (data?.publicUrl) {
      return { url: data.publicUrl, fromStorage: true };
    }
  }

  // Fallback to Data URL if Storage bucket is not created yet
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
  return { url: dataUrl, fromStorage: false };
}

export async function createPromoInSupabase(promo) {
  const { data, error } = await supabase
    .from('promos')
    .insert({
      id: promo.id,
      code: promo.code,
      title: promo.title,
      description: promo.description,
      discount_type: promo.discountType,
      discount_value: promo.discountValue,
      min_order: promo.minOrder,
      is_active: promo.isActive,
    })
    .select()
    .single();
  return error ? null : mapPromoRow(data);
}

export async function updatePromoInSupabase(promoId, updates) {
  const payload = {};
  if (updates.code !== undefined) payload.code = updates.code;
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.description !== undefined) payload.description = updates.description;
  if (updates.discountType !== undefined) payload.discount_type = updates.discountType;
  if (updates.discountValue !== undefined) payload.discount_value = updates.discountValue;
  if (updates.minOrder !== undefined) payload.min_order = updates.minOrder;
  if (updates.isActive !== undefined) payload.is_active = updates.isActive;
  const { error } = await supabase.from('promos').update(payload).eq('id', promoId);
  return !error;
}

export async function deletePromoInSupabase(promoId) {
  const { error } = await supabase.from('promos').delete().eq('id', promoId);
  return !error;
}

export async function updateStoreSettingsInSupabase(settings) {
  const { error } = await supabase
    .from('store_settings')
    .update({
      name: settings.name,
      tagline: settings.tagline,
      address: settings.address,
      hours: settings.hours,
      whatsapp_number: settings.whatsappNumber,
      whatsapp_display: settings.whatsappDisplay,
      instagram_url: settings.instagramUrl,
      tiktok_url: settings.tiktokUrl,
      maps_url: settings.mapsUrl,
    })
    .eq('id', 1);
  return !error;
}

export async function updateUserInSupabase(userId, updates, requesterId) {
  const rpcRes = await supabase.rpc('update_user_by_super_admin', {
    p_requester_id: requesterId,
    p_user_id: userId,
    p_username: updates.username,
    p_full_name: updates.fullName || updates.username,
    p_phone: updates.phone,
    p_email: updates.email,
    p_role: updates.role,
    p_initials: updates.initials,
    p_password: updates.password?.trim() || null,
  });

  if (!rpcRes.error) return { ok: true };

  if (rpcRes.error.code === 'PGRST202') {
    const payload = {
      username: updates.username,
      full_name: updates.fullName || updates.username,
      phone: updates.phone,
      email: updates.email,
      role: updates.role,
      initials: updates.initials,
    };
    if (updates.password?.trim()) {
      payload.password_hash = updates.password.trim();
    }
    const { error } = await supabase.from('users').update(payload).eq('id', userId);
    return { ok: !error, message: error?.message };
  }

  return { ok: false, message: rpcRes.error.message || 'Gagal memperbarui user.' };
}

export async function createUserBySuperAdmin({
  requesterId,
  username,
  fullName,
  phone,
  email,
  password,
  role,
  initials,
}) {
  const rpcRes = await supabase.rpc('create_user_by_super_admin', {
    p_requester_id: requesterId,
    p_username: username,
    p_full_name: fullName || username,
    p_email: email,
    p_phone: phone,
    p_password: password,
    p_role: role,
    p_initials: initials,
  });

  if (!rpcRes.error) {
    const userRow = Array.isArray(rpcRes.data) ? rpcRes.data[0] : rpcRes.data;
    if (userRow) return { ok: true, user: mapUserRow(userRow) };
  }

  // Fallback if RPC is not installed yet
  if (rpcRes.error?.code === 'PGRST202') {
    const { data, error } = await supabase
      .from('users')
      .insert({
        username,
        full_name: fullName || username,
        email,
        phone,
        password_hash: password,
        role,
        initials,
      })
      .select('id, username, full_name, email, phone, role, initials, created_at')
      .single();
    if (error) {
      return {
        ok: false,
        message: error.message?.includes('unique')
          ? 'Username, Email, atau No. WhatsApp sudah terdaftar.'
          : error.message || 'Gagal membuat user.',
      };
    }
    return { ok: true, user: mapUserRow(data) };
  }

  return {
    ok: false,
    message: rpcRes.error?.message?.includes('unique')
      ? 'Username, Email, atau No. WhatsApp sudah terdaftar.'
      : rpcRes.error?.message || 'Gagal membuat user.',
  };
}

export async function requestPasswordResetOtp(email) {
  const cleanEmail = email.trim().toLowerCase();

  const checkRes = await supabase.rpc('check_email_exists', {
    p_email: cleanEmail,
  });
  if (checkRes.error) {
    return {
      ok: false,
      message: checkRes.error.message || 'Gagal memeriksa email.',
    };
  }
  if (!checkRes.data) {
    return {
      ok: false,
      message: 'Email tidak terdaftar di Sreang Florist.',
    };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: cleanEmail,
    options: { shouldCreateUser: true },
  });

  if (error) {
    return {
      ok: false,
      message: error.message || 'Gagal mengirim kode OTP ke email.',
    };
  }

  return { ok: true };
}

export async function verifyOtpAndResetPassword({ email, otp, newPassword }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanOtp = otp.trim();

  const { error: otpError } = await supabase.auth.verifyOtp({
    email: cleanEmail,
    token: cleanOtp,
    type: 'email',
  });

  if (otpError) {
    return {
      ok: false,
      message: 'Kode OTP salah atau sudah kedaluwarsa.',
    };
  }

  const { error: resetError } = await supabase.rpc('reset_user_password_by_email', {
    p_email: cleanEmail,
    p_new_password: newPassword,
  });

  await supabase.auth.signOut();

  if (resetError) {
    return {
      ok: false,
      message: resetError.message || 'Gagal memperbarui password.',
    };
  }

  return { ok: true };
}

export async function deleteUserInSupabase(userId, requesterId) {
  const rpcRes = await supabase.rpc('delete_user_by_super_admin', {
    p_requester_id: requesterId,
    p_user_id: userId,
  });

  if (!rpcRes.error) return { ok: true };

  if (rpcRes.error.code === 'PGRST202') {
    const { error } = await supabase.from('users').delete().eq('id', userId);
    return { ok: !error, message: error?.message };
  }

  return { ok: false, message: rpcRes.error.message || 'Gagal menghapus user.' };
}
