import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../../../context/useApp';
import {
  DEFAULT_PICKUP_DATE,
  DEFAULT_PICKUP_TIME,
  MIX_FLOWER_ID,
} from '../../../shared/constants/orderConstants';
import { formatRupiah } from '../../../shared/utils/formatters';
import {
  buildBudgetArrangementSummary,
  buildSelectedFlowerItems,
  buildStandardArrangementSummary,
  calculatePromoDiscount,
  validateOrderPricing,
} from '../domain/pricingRules';
import { buildUniformOrderPayload } from '../domain/orderPayloadMapper';
import { buildOrderWhatsAppUrl } from '../services/whatsappService';

export function useCatalogOrder() {
  const { addOrder, user, katalog, models, wraps, flowers, sizes, promos, storeSettings, isLoadingInitial, showToast } =
    useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const sortedKatalog = useMemo(
    () => [...katalog].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)),
    [katalog]
  );

  const availableModels = useMemo(
    () => models.filter((m) => m.isAvailable !== false),
    [models]
  );
  const availableWraps = useMemo(
    () => wraps.filter((w) => w.isAvailable !== false),
    [wraps]
  );
  const availableFlowers = useMemo(
    () => flowers.filter((f) => f.isAvailable !== false),
    [flowers]
  );

  const defaultCatalogId = sortedKatalog[0]?.id || 'buket';
  const activeTab = searchParams.get('tab') || defaultCatalogId;
  const setActiveTab = (tab) => {
    setSearchParams(tab === defaultCatalogId ? {} : { tab }, {
      replace: true,
    });
  };
  const activeCategory = useMemo(
    () => sortedKatalog.find((k) => k.id === activeTab) || null,
    [sortedKatalog, activeTab]
  );

  const [selectedModelId, setSelectedModelId] = useState(
    availableModels[0]?.id || 'cone-style'
  );
  const [selectedWrapId, setSelectedWrapId] = useState(
    availableWraps[0]?.id || 'cellophane-transparan'
  );
  const [selectedFlowers, setSelectedFlowers] = useState({});
  const [pricingMode, setPricingMode] = useState('standard');
  const [selectedSizeId, setSelectedSizeId] = useState('M');
  const [customBudget, setCustomBudget] = useState(50000);
  const [pickupDate, setPickupDate] = useState(DEFAULT_PICKUP_DATE);
  const [pickupTime, setPickupTime] = useState(DEFAULT_PICKUP_TIME);
  const [notes, setNotes] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);
  const [formError, setFormError] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [isConfirmingOrder, setIsConfirmingOrder] = useState(false);
  const [confirmError, setConfirmError] = useState('');

  const selectedModel = useMemo(
    () =>
      availableModels.find((m) => m.id === selectedModelId) ||
      availableModels[0] ||
      models[0] || { id: selectedModelId, name: selectedModelId },
    [availableModels, models, selectedModelId]
  );

  const selectedWrap = useMemo(
    () =>
      availableWraps.find((w) => w.id === selectedWrapId) ||
      availableWraps[0] ||
      wraps[0] || { id: selectedWrapId, name: selectedWrapId },
    [availableWraps, wraps, selectedWrapId]
  );

  const selectedSize = useMemo(
    () =>
      sizes.find((s) => s.id === selectedSizeId) ||
      sizes[0] || {
        id: selectedSizeId,
        label: selectedSizeId,
        name: selectedSizeId,
        priceDelta: 0,
        minStems: 0,
        maxStems: null,
        detail: '',
      },
    [sizes, selectedSizeId]
  );

  const parsedBudget = Number(customBudget) || 0;
  const isMixSelected = Boolean(selectedFlowers[MIX_FLOWER_ID]);

  const selectedFlowerItems = useMemo(
    () => buildSelectedFlowerItems(availableFlowers, selectedFlowers),
    [availableFlowers, selectedFlowers]
  );

  const flowersTotal = useMemo(
    () => selectedFlowerItems.reduce((sum, item) => sum + item.subtotal, 0),
    [selectedFlowerItems]
  );

  const totalSelectedStems = useMemo(
    () =>
      isMixSelected
        ? 0
        : selectedFlowerItems.reduce((sum, item) => sum + item.qty, 0),
    [isMixSelected, selectedFlowerItems]
  );

  const arrangementSummary = useMemo(() => {
    const hasManualFlowers = !isMixSelected && selectedFlowerItems.length > 0;
    if (pricingMode === 'budget') {
      return buildBudgetArrangementSummary({
        parsedBudget,
        hasManualFlowers,
        flowersTotal,
      });
    }
    return buildStandardArrangementSummary({
      selectedSize,
      hasManualFlowers,
      flowersTotal,
      totalSelectedStems,
    });
  }, [
    pricingMode,
    parsedBudget,
    selectedSize,
    flowersTotal,
    isMixSelected,
    selectedFlowerItems.length,
    totalSelectedStems,
  ]);

  const pricingValidationMessage = useMemo(
    () =>
      validateOrderPricing({
        pricingMode,
        arrangementSummary,
        hasManualFlowers: !isMixSelected && selectedFlowerItems.length > 0,
        flowersTotal,
        selectedSize,
        parsedBudget,
      }),
    [
      pricingMode,
      arrangementSummary,
      isMixSelected,
      selectedFlowerItems.length,
      flowersTotal,
      selectedSize,
      parsedBudget,
    ]
  );

  const subtotal =
    pricingMode === 'budget' ? parsedBudget : selectedSize.priceDelta;

  const appliedPromo = useMemo(
    () =>
      appliedPromoCode
        ? promos.find(
          (p) =>
            p.isActive &&
            p.code.toUpperCase() === appliedPromoCode.toUpperCase()
        ) || null
        : null,
    [appliedPromoCode, promos]
  );

  const discountAmount = useMemo(
    () => calculatePromoDiscount(appliedPromo, subtotal),
    [appliedPromo, subtotal]
  );

  const totalPrice = Math.max(0, subtotal - discountAmount);

  const handleToggleFlower = (flowerId) => {
    const targetFlower = availableFlowers.find((f) => f.id === flowerId);
    if (!targetFlower) return;
    if (flowerId === MIX_FLOWER_ID) {
      setSelectedFlowers((prev) =>
        prev[MIX_FLOWER_ID] ? {} : { [MIX_FLOWER_ID]: 1 }
      );
      return;
    }
    if (isMixSelected) return;
    setSelectedFlowers((prev) =>
      prev[flowerId] > 0 ? prev : { ...prev, [flowerId]: 1 }
    );
  };

  const handleFlowerQty = (flowerId, delta) => {
    if (delta > 0 && !availableFlowers.some((f) => f.id === flowerId)) {
      return;
    }
    setSelectedFlowers((prev) => {
      const nextQty = (prev[flowerId] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[flowerId];
        return copy;
      }
      return { ...prev, [flowerId]: nextQty };
    });
  };

  const handleApplyPromo = () => {
    const clean = promoCodeInput.trim().toUpperCase();
    if (!clean) {
      setAppliedPromoCode('');
      setPromoMessage(null);
      return;
    }
    const found = promos.find(
      (p) => p.isActive && p.code.toUpperCase() === clean
    );
    if (!found) {
      setAppliedPromoCode('');
      setPromoMessage({
        ok: false,
        text: `Kode promo "${clean}" tidak ditemukan atau tidak aktif.`,
      });
      return;
    }
    if (subtotal < (found.minOrder || 0)) {
      setAppliedPromoCode('');
      setPromoMessage({
        ok: false,
        text: `Minimal pesanan ${formatRupiah(found.minOrder)} untuk kode ${found.code}.`,
      });
      return;
    }
    setAppliedPromoCode(found.code);
    setPromoMessage({
      ok: true,
      text: `Promo ${found.code} diterapkan (${found.title}).`,
    });
  };

  const clearPromo = () => {
    setPromoCodeInput('');
    setAppliedPromoCode('');
    setPromoMessage(null);
  };

  const handleSelectModelFromGrid = (modelId) => {
    if (!availableModels.some((m) => m.id === modelId)) return;
    setSelectedModelId(modelId);
    setActiveTab('kustom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      const warmMsg =
        'Halo! Silakan masuk ke akun Anda terlebih dahulu untuk melanjutkan pemesanan bunga ya.';
      showToast(warmMsg, 'info');
      navigate('/login', { state: { authNotice: warmMsg } });
      return;
    }

    if (availableModels.length === 0 || selectedModel?.isAvailable === false) {
      setFormError('Maaf, semua model buket sedang habis.');
      return;
    }
    if (availableWraps.length === 0 || selectedWrap?.isAvailable === false) {
      setFormError('Maaf, semua jenis wrap sedang habis.');
      return;
    }

    if (!pickupDate || !pickupTime) {
      setFormError('Mohon tentukan tanggal dan jam pengambilan.');
      return;
    }
    if (pricingValidationMessage) {
      setFormError(pricingValidationMessage);
      return;
    }

    const flowerNames =
      selectedFlowerItems.length > 0
        ? selectedFlowerItems.map((item) => item.name)
        : ['Mix Bebas'];

    const payload = buildUniformOrderPayload({
      customerName: user?.fullName || user?.username || 'Pelanggan Sreang',
      customerPhone: user?.phone || '081234567890',
      style: selectedModel.name,
      modelId: selectedModel.id,
      wrap: selectedWrap.name,
      wrapId: selectedWrap.id,
      size: pricingMode === 'standard' ? selectedSize.id : null,
      jenis_bunga: flowerNames,
      selectedFlowers: selectedFlowerItems,
      arrangementNote: arrangementSummary?.text || null,
      pricingMode,
      customBudget: pricingMode === 'budget' ? parsedBudget : null,
      subtotal,
      promoCode: discountAmount > 0 ? appliedPromo?.code : null,
      discountAmount,
      totalPrice,
      pickupDate,
      pickupTime,
      notes,
    });

    const waUrl = buildOrderWhatsAppUrl(storeSettings.whatsappNumber, payload);
    setConfirmError('');
    setPendingOrder({ payload, waUrl });
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const confirmPendingOrder = async () => {
    if (!pendingOrder || isConfirmingOrder) return;
    setConfirmError('');
    setIsConfirmingOrder(true);
    try {
      const newOrder = await addOrder(pendingOrder.payload);
      const waUrl = buildOrderWhatsAppUrl(storeSettings.whatsappNumber, newOrder);
      setLastCreatedOrder({ order: newOrder, waUrl });
      setPendingOrder(null);
      showToast(`Pesanan ${newOrder.id} berhasil disimpan ke Keranjang!`, 'success');
    } catch (err) {
      setConfirmError(err?.message || 'Gagal menyimpan pesanan. Silakan coba lagi.');
    } finally {
      setIsConfirmingOrder(false);
    }
  };

  const cancelPendingOrder = () => {
    if (isConfirmingOrder) return;
    setConfirmError('');
    setPendingOrder(null);
  };

  return {
    activeTab,
    setActiveTab,
    katalog: sortedKatalog,
    activeCategory,
    availableModels,
    availableWraps,
    availableFlowers,
    isLoadingInitial,
    models,
    wraps,
    flowers,
    sizes,
    promos,
    selectedModelId,
    setSelectedModelId,
    selectedModel,
    selectedWrapId,
    setSelectedWrapId,
    selectedWrap,
    selectedFlowers,
    isMixSelected,
    selectedFlowerItems,
    flowersTotal,
    totalSelectedStems,
    pricingMode,
    setPricingMode,
    selectedSizeId,
    setSelectedSizeId,
    selectedSize,
    customBudget,
    setCustomBudget,
    parsedBudget,
    arrangementSummary,
    pricingValidationMessage,
    pickupDate,
    setPickupDate,
    pickupTime,
    setPickupTime,
    notes,
    setNotes,
    promoCodeInput,
    setPromoCodeInput,
    appliedPromoCode,
    appliedPromo,
    promoMessage,
    subtotal,
    discountAmount,
    totalPrice,
    formError,
    lastCreatedOrder,
    pendingOrder,
    isConfirmingOrder,
    confirmError,
    confirmPendingOrder,
    cancelPendingOrder,
    handleToggleFlower,
    handleFlowerQty,
    handleApplyPromo,
    clearPromo,
    handleSelectModelFromGrid,
    handleOrderSubmit,
  };
}
