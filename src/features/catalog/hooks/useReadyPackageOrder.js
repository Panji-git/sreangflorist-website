import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../../context/useApp';
import {
  DEFAULT_PICKUP_DATE,
  DEFAULT_PICKUP_TIME,
} from '../../../shared/constants/orderConstants';
import { formatRupiah } from '../../../shared/utils/formatters';
import { calculatePromoDiscount } from '../domain/pricingRules';
import {
  buildUniformOrderPayload,
  resolvePackageMapping,
} from '../domain/orderPayloadMapper';
import { buildOrderWhatsAppUrl } from '../services/whatsappService';

export function useReadyPackageOrder(catalogId = 'buket') {
  const { addOrder, user, packages, promos, storeSettings, isLoadingInitial, showToast } = useApp();
  const navigate = useNavigate();

  const categoryPackages = useMemo(
    () => packages.filter((p) => (p.catalogId || 'buket') === catalogId),
    [packages, catalogId]
  );

  const availablePackages = useMemo(
    () => categoryPackages.filter((p) => p.isAvailable !== false),
    [categoryPackages]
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
  const [pendingOrder, setPendingOrder] = useState(null);
  const [isConfirmingOrder, setIsConfirmingOrder] = useState(false);
  const [confirmError, setConfirmError] = useState('');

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
    if (!availablePackages.some((p) => p.id === pkgId)) return;
    setSelectedPackageId(pkgId);
    const formEl = document.getElementById('paket-order-form');
    if (formEl) {
      formEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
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

    if (!selectedPackage) {
      setFormError('Silakan pilih paket buket terlebih dahulu.');
      return;
    }
    if (!pickupDate || !pickupTime) {
      setFormError('Mohon tentukan tanggal dan jam pengambilan.');
      return;
    }

    const mapped = resolvePackageMapping(selectedPackage);
    const payload = buildUniformOrderPayload({
      customerName: user?.fullName || user?.username || 'Pelanggan Sreang',
      customerPhone: user?.phone || '081234567890',
      style: mapped.style,
      modelId: mapped.modelId,
      wrap: mapped.wrap,
      wrapId: mapped.wrapId,
      size: mapped.size,
      jenis_bunga: mapped.jenis_bunga,
      selectedFlowers: mapped.jenis_bunga.map((name) => ({
        name,
        qty: 1,
        pricePerStem: 0,
        subtotal: 0,
      })),
      arrangementNote: 'Rangkaian standar Sreang Florist',
      pricingMode: 'standard',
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
    packages: categoryPackages,
    availablePackages,
    isLoadingInitial,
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
    pendingOrder,
    isConfirmingOrder,
    confirmError,
    confirmPendingOrder,
    cancelPendingOrder,
    handleSelectPackage,
    handleApplyPromo,
    clearPromo,
    handleOrderSubmit,
  };
}
