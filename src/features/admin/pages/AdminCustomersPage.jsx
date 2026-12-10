import { useMemo, useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useApp } from '../../../context/useApp';
import { formatRupiah } from '../../../shared/utils/formatters';
import ConfirmModal from '../../../components/ConfirmModal';
import CustomSelect from '../../../components/CustomSelect';
import { aggregateCustomerStats } from '../domain/dashboardStats';

export default function AdminCustomersPage() {
  const { users, orders, user: currentUser, createUser, updateUser, deleteUser } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [formState, setFormState] = useState({
    fullName: '',
    username: '',
    phone: '',
    email: '',
    role: 'customer',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const userStats = useMemo(() => aggregateCustomerStats(orders), [orders]);

  const openCreateModal = () => {
    setEditingUser(null);
    setFormState({
      fullName: '',
      username: '',
      phone: '',
      email: '',
      role: 'customer',
      password: '',
    });
    setShowPassword(false);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (target) => {
    setEditingUser(target);
    setFormState({
      fullName: target.fullName || target.username || '',
      username: target.username || '',
      phone: target.phone || '',
      email: target.email || '',
      role: target.role || 'customer',
      password: '',
    });
    setShowPassword(false);
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formState.fullName.trim() || !formState.username.trim() || !formState.phone.trim() || !formState.email.trim()) {
      setFormError('Nama Lengkap, Username, No. WhatsApp, dan Email wajib diisi.');
      return;
    }
    if (!editingUser && !formState.password) {
      setFormError('Password wajib diisi untuk user baru (minimal 8 karakter).');
      return;
    }
    if (formState.password && formState.password.length < 8) {
      setFormError('Password minimal 8 karakter.');
      return;
    }

    setIsSaving(true);
    try {
      if (editingUser) {
        await updateUser(editingUser.id, formState);
        closeModal();
      } else {
        const res = await createUser(formState);
        if (!res.ok) {
          setFormError(res.message || 'Gagal membuat user.');
          return;
        }
        closeModal();
      }
    } finally {
      setIsSaving(false);
    }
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
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--ink)] sm:text-3xl">
            Kelola User & Pelanggan
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-muted)]">
            Tambah akun customer/admin, edit data lengkap, ubah password, atau hapus user
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#f2c230] px-5 py-2.5 text-sm font-bold text-[#143a2a] transition hover:brightness-95"
        >
          <Plus size={16} />
          Tambah User
        </button>
      </div>

      <div className="admin-panel">
        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
          {users.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--ink-muted)]">
              Belum ada data user.
            </div>
          ) : (
            users.map((u) => {
              const stats = userStats.get(u.phone) ||
                userStats.get(u.fullName) ||
                userStats.get(u.username) || { totalOrders: 0, totalSpent: 0 };
              const isSelf = u.id === currentUser?.id;

              return (
                <div
                  key={u.id}
                  className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4 text-sm"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#f2c230] text-xs font-bold text-[#1f3d32]">
                        {u.initials}
                      </span>
                      <div>
                        <div className="font-semibold text-[var(--ink)]">{u.fullName || u.username}</div>
                        <div className="text-xs text-[var(--ink-muted)]">@{u.username} • {u.phone}</div>
                      </div>
                    </div>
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
                  </div>

                  <div className="mb-3 space-y-1 border-t border-[var(--line)] pt-2.5 text-xs">
                    <div className="truncate text-[var(--ink-muted)]">{u.email}</div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-[var(--ink-muted)]">{stats.totalOrders} pesanan</span>
                      <span className="font-bold text-[var(--sb-highlight)]">
                        {formatRupiah(stats.totalSpent)}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(u)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-semibold text-[var(--ink)] transition hover:border-[#f2c230] hover:text-[var(--sb-highlight)]"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => handleDeleteUser(u)}
                      className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-[var(--card)] px-3 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/10 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={13} />
                      Hapus
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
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
                    userStats.get(u.fullName) ||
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
                          <div>
                            <div className="font-semibold text-[var(--ink)]">
                              {u.fullName || u.username}
                            </div>
                            <div className="text-xs text-[var(--ink-muted)]">
                              @{u.username}
                            </div>
                          </div>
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

      {modalOpen && (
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
                {editingUser ? 'Edit Data User' : 'Tambah User Baru'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="cursor-pointer rounded-lg p-1 text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              {formError && (
                <div className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs font-medium text-rose-700 [[data-theme=dark]_&]:text-rose-300">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    placeholder="cth. Nadia Saraswati"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                    value={formState.fullName}
                    onChange={(e) =>
                      setFormState((p) => ({ ...p, fullName: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                    Username
                  </label>
                  <input
                    type="text"
                    placeholder="cth. nadia.saraswati"
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--page)] px-3.5 py-2 text-sm text-[var(--ink)] focus:border-[#f2c230] focus:outline-none"
                    value={formState.username}
                    onChange={(e) =>
                      setFormState((p) => ({
                        ...p,
                        username: e.target.value.toLowerCase().replace(/\s+/g, ''),
                      }))
                    }
                  />
                </div>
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
                <CustomSelect
                  ariaLabel="Role Akun"
                  value={formState.role}
                  onChange={(val) => setFormState((p) => ({ ...p, role: val }))}
                  options={[
                    { value: 'customer', label: 'customer' },
                    { value: 'admin', label: 'admin' },
                    { value: 'super_admin', label: 'super_admin' },
                  ]}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--ink-muted)]">
                  {editingUser
                    ? 'Password Baru (kosongkan jika tidak diubah)'
                    : 'Password (minimal 8 karakter)'}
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
                  onClick={closeModal}
                  className="cursor-pointer rounded-full border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--ink)]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#f2c230] px-5 py-2 text-xs font-semibold text-[#1f3d32] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {isSaving && <Loader2 size={14} className="animate-spin" />}
                  {isSaving
                    ? 'Menyimpan...'
                    : editingUser
                      ? 'Simpan Perubahan'
                      : 'Buat User'}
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
