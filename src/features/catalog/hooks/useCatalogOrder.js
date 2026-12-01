import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SIZE_OPTIONS } from '../../../data/mockData';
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
import { buildOrderWhatsAppUrl } from '../services/whatsappService';

export function useCatalogOrder() {
  const { addOrder, user, models, wraps, flowers, promos, storeSettings } =
    useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const availableModels = useMemo(
    () => models.filter((m) => m.isAvailable !== false),
    [models]
  );
  const availableWraps = useMemo(
    () => wraps.filter((w) => w.isAvailable !== false),
    [wraps]
  );

  const activeTab = searchParams.get('tab') === 'kustom' ? 'kustom' : 'buket';
  const setActiveTab = (tab) => {
    setSearchParams(tab === 'kustom' ? { tab: 'kustom' } : {}, {
      replace: true,
    });
  };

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

  const selectedModel = useMemo(
    () =>
      availableModels.find((m) => m.id === selectedModelId) ||
      availableModels[0] ||
      models[0],
    [availableModels, models, selectedModelId]
  );

  const selectedWrap = useMemo(
    () =>
      availableWraps.find((w) => w.id === selectedWrapId) ||
      availableWraps[0] ||
      wraps[0],
    [availableWraps, wraps, selectedWrapId]
  );

  const selectedSize = useMemo(
    () => SIZE_OPTIONS.find((s) => s.id === selectedSizeId) || SIZE_OPTIONS[1],
    [selectedSizeId]
  );

  const parsedBudget = Number(customBudget) || 0;
  const isMixSelected = Boolean(selectedFlowers[MIX_FLOWER_ID]);

  const selectedFlowerItems = useMemo(
    () => buildSelectedFlowerItems(flowers, selectedFlowers),
    [flowers, selectedFlowers]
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

  const flowersSummaryText = useMemo(() => {
    if (isMixSelected || selectedFlowerItems.length === 0) {
      return 'Mix Bebas (Dipercayakan ke florist)';
    }
    return selectedFlowerItems
      .map((f) => `${f.qty} tangkai ${f.name}`)
      .join(', ');
  }, [isMixSelected, selectedFlowerItems]);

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
    setSelectedModelId(modelId);
    setActiveTab('kustom');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!pickupDate || !pickupTime) {
      setFormError('Mohon tentukan tanggal dan jam pengambilan.');
      return;
    }
    if (pricingValidationMessage) {
      setFormError(pricingValidationMessage);
      return;
    }

    const newOrder = addOrder({
      customerName: user?.username || 'Pelanggan Sreang',
      customerPhone: user?.phone || '081234567890',
      modelId: selectedModel.id,
      modelName: selectedModel.name,
      wrapId: selectedWrap.id,
      wrapName: selectedWrap.name,
      selectedFlowers: selectedFlowerItems,
      flowersSummary: flowersSummaryText,
      arrangementNote: arrangementSummary?.text || null,
      pricingMode,
      sizeId: pricingMode === 'standard' ? selectedSize.id : null,
      sizeLabel:
        pricingMode === 'standard'
          ? `Size ${selectedSize.label}`
          : 'Custom Budget',
      customBudget: pricingMode === 'budget' ? parsedBudget : null,
      subtotal,
      promoCode: discountAmount > 0 ? appliedPromo?.code : null,
      discountAmount,
      totalPrice,
      pickupDate,
      pickupTime,
      notes,
    });

    const waUrl = buildOrderWhatsAppUrl(storeSettings.whatsappNumber, newOrder);
    setLastCreatedOrder({ order: newOrder, waUrl });
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return {
    activeTab,
    setActiveTab,
    availableModels,
    availableWraps,
    flowers,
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
    handleToggleFlower,
    handleFlowerQty,
    handleApplyPromo,
    clearPromo,
    handleSelectModelFromGrid,
    handleOrderSubmit,
  };
}
