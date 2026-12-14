"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Card from "@/components/ui/card";

export default function PromoManagementPage() {
  const pathname = usePathname();
  const [promos, setPromos] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    code?: string;
    name?: string;
    discount_type?: string;
    discount_value?: string;
    max_discount?: string;
    start_at?: string;
    end_at?: string;
  }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch promos
  useEffect(() => {
    const loadPromos = async () => {
      try {
        const res = await fetch("/api/admin/promos", {
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        setPromos(json.data ?? []);
      } catch (error) {
        console.error("Gagal memuat promos:", error);
      }
    };
    loadPromos();
  }, [pathname]);

  // Validate form manually (no yup dependency)
  const validate = (values: any) => {
    const newErrors: any = {};
    
    if (!values.code?.trim()) newErrors.code = "Kode promo wajib diisi";
    if (!values.name?.trim()) newErrors.name = "Nama promo wajib diisi";
    
    if (values.discount_type && !["percent", "fixed"].includes(values.discount_type)) {
      newErrors.discount_type = "Jenis diskon harus 'percent' atau 'fixed'";
    }
    
    if (values.discount_type === "percent") {
      const numericVal = parseFloat(values.discount_value || "0");
      if (isNaN(numericVal) || numericVal < 1 || numericVal > 100) {
        newErrors.discount_value = "Untuk tipe persen, nilai harus antara 1-100";
      }
    } else if (values.discount_type === "fixed") {
      const numericVal = parseFloat(values.discount_value || "0");
      if (isNaN(numericVal) || numericVal <= 0) {
        newErrors.discount_value = "Untuk tipe nominal, nilai harus lebih dari 0";
      }
    }
    
    if (!values.start_at) newErrors.start_at = "Tanggal mulai wajib diisi";
    if (!values.end_at) newErrors.end_at = "Tanggal akhir wajib diisi";
    else if (new Date(values.end_at) < new Date(values.start_at)) {
      newErrors.end_at = "Tanggal akhir harus setelah tanggal mulai";
    }
    
    if (!values.applies_to) newErrors.applies_to = "Lama aplikasi wajib dipilih";

    if (values.discount_type === "percent" && values.max_discount) {
      const maxVal = parseFloat(values.max_discount);
      if (isNaN(maxVal) || maxVal <= 0 || maxVal > 100) {
        newErrors.max_discount = "Max diskon harus antara 1-100 (persen)";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit
  const onSubmit = async (data: any) => {
    if (!validate(data)) {
      return;
    }
    
    try {
      setIsSubmitting(true);
      const method = editingPromo ? "PUT" : "POST";
      const url = editingPromo
        ? `/api/admin/promos/${editingPromo.id}`
        : "/api/admin/promos";

      const res = await fetch(url, {
        method,
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      setIsSubmitting(false);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `HTTP ${res.status}`);
      }

      setIsModalOpen(false);
      // Refresh promos list
      const reload = async () => {
        const r = await fetch("/api/admin/promos", {
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        });
        if (r.ok) {
          const payload = await r.json();
          setPromos(payload?.data ?? []);
        }
      };
      reload();
      alert(editingPromo ? "Promo berhasil diupdate!" : "Promo berhasil dibuat!");
    } catch (error: any) {
      setIsSubmitting(false);
      console.error("Error:", error);
      alert("Terjadi kesalahan saat menyimpan promo");
    }
  };

  // Handle delete
  const handleDelete = async (id: number) => {
    if (confirm("Apakah yakin ingin menghapus promo ini?")) {
      try {
        const res = await fetch(`/api/admin/promos/${id}`, {
          method: "DELETE",
          credentials: "same-origin",
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error("Gagal menghapus promo");
        setPromos((current) => current.filter((p) => p.id !== id));
        setIsModalOpen(false);
      } catch (error: any) {
        console.error("Delete error:", error);
      }
    }
  };

  // Compute filtered/sorted promos
  const filteredPromos = promos.filter((promo) => {
    const matchesSearch =
      promo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus
      ? promo.is_active === (filterStatus === "active")
      : true;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4 text-foreground">Manajemen Promo</h2>

      {/* Search and Filter */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 mb-4">
        <input
          placeholder="Cari promo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus:border-ocean"
        />
        <select
          value={filterStatus ?? ""}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus:border-ocean"
        >
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="inactive">Nonaktif</option>
        </select>
      </div>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          {promos.length === 0 ? (
            <p className="text-muted text-sm py-8">Tidak ada promo yang sesuai filter.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line bg-surface">
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted">Nama</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted">Jenis</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted">Nilai</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted">Periode</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted">Status</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-muted">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filteredPromos.map((promo) => (
                  <tr key={promo.id} className="border-b border-line">
                    <td className="px-3 py-3 font-medium text-foreground">
                      {promo.code} - {promo.name}
                    </td>
                    <td className="px-3 py-3">
                      <span className={promo.discount_type === "percent" ? "text-info" : "text-success"}>
                        {promo.discount_type}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      {promo.discount_type === "percent"
                        ? `${promo.discount_value}%`
                        : `Rp ${Number(promo.discount_value).toLocaleString()}`}
                    </td>
                    <td className="px-3 py-3">
                      {promo.start_at?.slice(0, 10) ?? "-"} - {promo.end_at?.slice(0, 10) ?? "-"}
                    </td>
                    <td className="px-3 py-3">
                      <span className={promo.is_active ? "text-success" : "text-muted"}>
                        {promo.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPromo(promo);
                            setErrors({});
                            setIsModalOpen(true);
                          }}
                          className="text-primary text-sm underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(promo.id)}
                          className="text-danger text-sm underline"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-surface rounded-lg p-6 w-full max-w-lg outline-none shadow-2xl my-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingPromo ? "Edit Promo" : "Tambah Promo Baru"}
            </h3>

            <form
              onSubmit={async (e: React.SubmitEvent) => {
                e.preventDefault();
                const data: any = {};
                const inputs = e.target.elements as HTMLCollectionOf<HTMLInputElement>;
                for (let i = 0; i < inputs.length; i++) {
                  const input = inputs[i];
                  if (!input.name) continue;
                  if (input.type === "radio" || input.type === "checkbox") {
                    if (input.checked) data[input.name] = input.value;
                    continue;
                  }
                  if (input.type === "submit" || input.type === "button") continue;
                  if (input.value !== undefined && input.value !== null) {
                    data[input.name] = input.value;
                  }
                }
                data.is_active = data.is_active === "true";
                await onSubmit(data);
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-sm font-medium mb-1">Kode Promo</label>
                <input
                  name="code"
                  required
                  defaultValue={editingPromo?.code ?? ""}
                  className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus:border-ocean"
                  placeholder="PROMO001"
                />
                {errors.code && <p className="text-xs text-danger mt-1">{errors.code}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-1">Nama Promo</label>
                <input
                  name="name"
                  required
                  defaultValue={editingPromo?.name ?? ""}
                  className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus:border-ocean"
                  placeholder="Promo Hari Jadi"
                />
                {errors.name && <p className="text-xs text-danger mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="text-sm font-medium mb-1">Deskripsi</label>
                <input
                  name="description"
                  defaultValue={editingPromo?.description ?? ""}
                  className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus:border-ocean"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1">Jenis Diskon</label>
                  <select
                    name="discount_type"
                    required
                    defaultValue={editingPromo?.discount_type ?? "percent"}
                    className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                  >
                    <option value="percent">Persen (%)</option>
                    <option value="fixed">Nominal (Rp)</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-1">Nilai Diskon</label>
                  <input
                    name="discount_value"
                    required
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.discount_value ?? ""}
                    className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1">Tanggal Mulai</label>
                  <input
                    name="start_at"
                    required
                    type="date"
                    defaultValue={editingPromo?.start_at?.slice(0, 10) ?? ""}
                    className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1">Tanggal Akhir</label>
                  <input
                    name="end_at"
                    required
                    type="date"
                    defaultValue={editingPromo?.end_at?.slice(0, 10) ?? ""}
                    className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1">Status</label>
                <div className="grid grid-cols-2 gap-2">
                  <label>
                    <input
                      name="is_active"
                      type="radio"
                      value="true"
                      defaultChecked={editingPromo?.is_active === true}
                      className="rounded border-primary"
                    />
                    Aktif
                  </label>
                  <label>
                    <input
                      name="is_active"
                      type="radio"
                      value="false"
                      defaultChecked={!editingPromo || editingPromo.is_active === false}
                      className="rounded border-primary"
                    />
                    Nonaktif
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium mb-1">Prioritas</label>
                  <input
                    name="priority"
                    type="number"
                    min={0}
                    defaultValue={editingPromo?.priority ?? 0}
                    className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-1">Lama Aplikasi</label>
                  <select
                    name="applies_to"
                    defaultValue={editingPromo?.applies_to ?? "all"}
                    className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                  >
                    <option value="all">Semua</option>
                    <option value="ticket">Ticket</option>
                    <option value="vehicle">Kendaraan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-1">Minimal Pembelian</label>
                <input
                  name="min_purchase"
                  type="number"
                  step="0.01"
                  defaultValue={editingPromo?.min_purchase ?? ""}
                  className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                />
                <small className="text-xs text-muted">Opsional, dalam rupiah</small>
              </div>

              <div>
                <label className="text-sm font-medium mb-1">Max Diskon (%) — hanya tipe persen</label>
                <input
                  name="max_discount"
                  type="number"
                  step="0.01"
                  min={1}
                  max={100}
                  defaultValue={editingPromo?.max_discount ?? ""}
                  className="w-full rounded-lg border-line py-2 pl-3 text-sm focus:outline-none focus-border-ocean"
                />
                <small className="text-xs text-muted">
                  Opsional, plafon persen dari dasar diskon. Contoh: 20 berarti maksimal 20%.
                </small>
                {errors.max_discount && <p className="text-xs text-danger mt-1">{errors.max_discount}</p>}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 rounded-lg border-line text-sm font-medium hover:bg-surface transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2 rounded-lg bg-ocean text-white font-medium transition-colors hover:bg-ocean/90 disabled:opacity-50"
                >
                  {editingPromo ? "Update" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Promo Button */}
      <div className="mt-6">
        <button
          type="button"
          onClick={() => {
            setEditingPromo(null);
            setErrors({});
            setIsModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 text-white font-medium hover:bg-teal-500 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Tambah Promo
        </button>
      </div>
    </div>
  );
}