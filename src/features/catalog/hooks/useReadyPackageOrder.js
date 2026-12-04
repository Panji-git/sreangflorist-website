import { useMemo, useState } from 'react';
import { useApp } from '../../../context/useApp';
import {
  DEFAULT_PICKUP_DATE,
  DEFAULT_PICKUP_TIME,
} from '../../../shared/constants/orderConstants';
import { formatRupiah } from '../../../shared/utils/formatters';
import { calculatePromoDiscount } from '../domain/pricingRules';
import { buildOrderWhatsAppUrl } from '../services/whatsappService';

export function useReadyPackageOrder() {
  const { addOrder, user, packages, promos, storeSettings } = useApp();

  const availablePackages = useMemo(
    () => packages.filter((p) => p.isAvailable !== false),
    [packages]
  );

  const [selectedPackageId, setSelectedPackageId] = useState(
    availablePackages[0]?.id || ''
  );
  const [pickupDate, setPickupDate] = useState(DEFAULT_PICKUP_DATE);
  const [pickupTime, setPickupTime] = useState(DEFAULT_PICKUP_TIME);
  const [notes, setNotes] = useState('');
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState('');
  const [promoMessage, setPromoMessage] = useState(null);
  const [formError, setFormError] = useState('');
  const [lastCreatedOrder, setLastCreatedOrder] = useState(null);

  const selectedPackage = useMemo(
    () =>
      availablePackages.find((p) => p.id === selectedPackageId) ||
      availablePackages[0] ||
      null,
    [availablePackages, selectedPackageId]
  );

  const subtotal = selectedPackage?.price || 0;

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

  const handleSelectPackage = (pkgId) => {
    setSelectedPackageId(pkgId);
    const formEl = document.getElementById('paket-order-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!selectedPackage) {
      setFormError('Silakan pilih paket buket terlebih dahulu.');
      return;
    }
    if (!pickupDate || !pickupTime) {
      setFormError('Mohon tentukan tanggal dan jam pengambilan.');
      return;
    }

    const newOrder = addOrder({
      customerName: user?.username || 'Pelanggan Sreang',
      customerPhone: user?.phone || '081234567890',
      modelId: selectedPackage.id,
      modelName: selectedPackage.name,
      wrapId: selectedPackage.id,
      wrapName: selectedPackage.wrapName,
      flowersSummary: `Paket ${selectedPackage.name}`,
      arrangementNote: 'Paket jadi siap rangkai sesuai standar Sreang Florist',
      pricingMode: 'package',
      sizeId: null,
      sizeLabel: 'Paket Siap Pilih',
      customBudget: null,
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
    availablePackages,
    selectedPackage,
    promos,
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
    handleSelectPackage,
    handleApplyPromo,
    clearPromo,
    handleOrderSubmit,
  };
}
