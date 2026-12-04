import { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Trash2, X } from 'lucide-react';
import { useApp } from '../../../context/useApp';
import { formatRupiah } from '../../../shared/utils/formatters';
import ConfirmModal from '../../../components/ConfirmModal';
import { aggregateCustomerStats } from '../domain/dashboardStats';

export default function AdminCustomersPage() {
  const { users, orders, user: currentUser, updateUser, deleteUser } = useApp();
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [formState, setFormState] = useState({
    username: '',
    phone: '',
    email: '',
    role: 'customer',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const userStats = useMemo(() => aggregateCustomerStats(orders), [orders]);

  const openEditModal = (target) => {
    setEditingUser(target);
    setFormState({
      username: target.username || '',
      phone: target.phone || '',
      email: target.email || '',
      role: target.role || 'customer',
      password: '',
    });
    setShowPassword(false);
    setFormError('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    setFormError('');
    if (!formState.username.trim() || !formState.phone.trim() || !formState.email.trim()) {
      setFormError('Username, No. WhatsApp, dan Email wajib diisi.');
      return;
    }
    if (formState.password && formState.password.length < 8) {
      setFormError('Password baru minimal 8 karakter.');
      return;
    }
    updateUser(editingUser.id, formState);
    setEditingUser(null);
  };

  const handleDeleteUser = (target) => {
    if (target.id !== currentUser?.id) setDeletingUser(target);
  };

  const confirmDeleteUser = () => {
    if (!deletingUser) return;
    deleteUser(deletingUser.id);
    setDeletingUser(null);
  };

  return (
    <section className="py-2">
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
          Kelola User & Pelanggan
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">
          Edit data lengkap, ubah password, atau hapus akun user terdaftar
        </p>
      </div>

      <div className="admin-panel">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--line)] text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">No. WhatsApp</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Transaksi</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]"
                  >
                    Belum ada data user.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const stats = userStats.get(u.phone) ||
                    userStats.get(u.username) || { totalOrders: 0, totalSpent: 0 };
                  const isSelf = u.id === currentUser?.id;

                  return (
                    <tr
                      key={u.id}
                      className="border-t border-[var(--line)] text-sm"
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f2c230] text-xs font-bold text-[#1f3d32]">
                            {u.initials}
                          </span>
                          <span className="font-semibold text-[var(--ink)]">
                            {u.username}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--ink-muted)]">
                        {u.phone}
                      </td>
                      <td className="px-4 py-3.5 text-[var(--ink-muted)]">
                        {u.email}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            u.role === 'super_admin'
                              ? 'bg-purple-500/20 text-purple-400'
                              : u.role === 'admin'
                                ? 'bg-[#f2c230]/20 text-[var(--sb-highlight)]'
                                : 'bg-[#86c8b0]/20 text-[#86c8b0]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-xs text-[var(--ink-muted)]">
                          {stats.totalOrders} pesanan
                        </div>
                        <div className="font-bold text-[var(--sb-highlight)]">
                          {formatRupiah(stats.totalSpent)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--page)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
                          >
                            <Pencil size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(u)}
                            title={
                              isSelf
                                ? 'Tidak dapat menghapus akun yang sedang aktif'
                                : 'Hapus user'
                            }
                            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={13} />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-user-title"
        >
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="edit-user-title"
                className="text-lg font-bold text-[var(--ink)]"
              >
                Edit Data User
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label="Tutup modal"
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3.5">
              {formError && (
                <div className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-300">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Username / Nama Lengkap
                </label>
                <input
                  type="text"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.username}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, username: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  No. WhatsApp / Telepon
                </label>
                <input
                  type="tel"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.phone}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, phone: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Alamat Email
                </label>
                <input
                  type="email"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.email}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, email: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Role Akun
                </label>
                <select
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                  value={formState.role}
                  onChange={(e) =>
                    setFormState((p) => ({ ...p, role: e.target.value }))
                  }
                >
                  <option value="customer">customer</option>
                  <option value="admin">admin</option>
                  <option value="super_admin">super_admin</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  Password Baru (kosongkan jika tidak diubah)
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Minimal 8 karakter"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 pr-10 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                    value={formState.password}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, password: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label="Tampilkan password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--ink-muted)]"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-full bg-[#f2c230] px-5 py-2 text-xs font-semibold text-[#1f3d32]"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingUser)}
        title="Hapus Data User"
        message={
          deletingUser
            ? `Apakah Anda yakin ingin menghapus user "${deletingUser.username}" (${deletingUser.email})? Tindakan ini tidak dapat dibatalkan.`
            : ''
        }
        confirmLabel="Ya, Hapus User"
        onConfirm={confirmDeleteUser}
        onCancel={() => setDeletingUser(null)}
      />
    </section>
  );
}
