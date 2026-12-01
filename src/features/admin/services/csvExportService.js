export function exportOrdersToCsv(orders) {
  const headers = [
    'ID Pesanan',
    'Nama Pelanggan',
    'No. Telepon',
    'Model Buket',
    'Jenis Wrap',
    'Ukuran/Budget',
    'Tanggal Ambil',
    'Jam Ambil',
    'Total Harga',
    'Status',
    'Catatan',
  ];

  const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = orders.map((o) => [
    o.id,
    o.customerName,
    o.customerPhone,
    o.modelName,
    o.wrapName,
    o.pricingMode === 'budget' ? `Custom Budget (${o.customBudget})` : o.sizeLabel,
    o.pickupDate,
    o.pickupTime,
    o.totalPrice,
    o.status,
    o.notes || '-',
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `riwayat-pesanan-sreang-florist-${new Date().toISOString().slice(0, 10)}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
