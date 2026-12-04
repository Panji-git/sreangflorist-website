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

export function exportOrdersToExcel(orders) {
  const escapeHtml = (val) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const headers = [
    'ID Pesanan',
    'Nama Pelanggan',
    'No. Telepon',
    'Style / Model',
    'Jenis Wrap',
    'Jenis Bunga',
    'Ukuran / Budget',
    'Tanggal Ambil',
    'Jam Ambil',
    'Total Harga',
    'Status',
    'Catatan',
  ];

  const rowsHtml = orders
    .map((o) => {
      const bunga = Array.isArray(o.jenis_bunga)
        ? o.jenis_bunga.join(', ')
        : o.flowersSummary || '-';
      const sizeOrBudget =
        o.pricingMode === 'budget' ? `Custom Budget (${o.customBudget})` : o.sizeLabel;
      const cells = [
        o.id,
        o.customerName,
        o.customerPhone,
        o.style || o.modelName,
        o.wrap || o.wrapName,
        bunga,
        sizeOrBudget,
        o.pickupDate,
        o.pickupTime,
        o.totalPrice,
        o.status,
        o.notes || '-',
      ];
      return `<tr>${cells.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`;
    })
    .join('');

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <table border="1">
          <thead>
            <tr style="background-color:#155F49;color:#ffffff;font-weight:bold;">
              ${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </body>
    </html>
  `;

  const blob = new Blob(['\uFEFF', html], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `laporan-pesanan-sreang-florist-${new Date().toISOString().slice(0, 10)}.xls`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
