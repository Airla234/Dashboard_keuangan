import { useState, useEffect } from 'react';
import api from '../api';
import TransactionList from './transactionlist';
import { Wallet, ArrowUpCircle, ArrowDownCircle, Plus, LogOut } from 'lucide-react';

export default function Dashboard({ user, onLogout }) {
  const [summary, setSummary] = useState({ totalBalance: 0, totalIncome: 0, totalExpense: 0 });
  const [transactions, setTransactions] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    amount: '',
    type: 'income',
    category: 'Gaji',
    date: new Date().toISOString().split('T')[0],
  });

  const fetchTransactions = async () => {
    try {
      const res = await api.get('/transactions');
      setSummary(res.data.summary);
      setTransactions(res.data.transactions);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) onLogout();
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const formatRupiah = (angka) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/transactions/${editId}`, form);
        setEditId(null);
      } else {
        await api.post('/transactions', form);
      }
      setForm({ title: '', amount: '', type: 'income', category: 'Gaji', date: new Date().toISOString().split('T')[0] });
      fetchTransactions();
    } catch {
      alert('Gagal menyimpan transaksi');
    }
  };

  const handleEdit = (item) => {
    setEditId(item.id);
    setForm({ title: item.title, amount: item.amount, type: item.type, category: item.category, date: item.date.split('T')[0] });
  };

  const handleDelete = async (id) => {
    if (!confirm('Hapus transaksi ini?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      fetchTransactions();
    } catch {
      alert('Gagal menghapus transaksi');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2.5">
          <div className="bg-indigo-600 p-2 rounded-lg text-white"><Wallet size={22} /></div>
          <span className="font-bold text-lg text-slate-800">FinDash</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-600 hidden sm:inline">Halo, <strong className="text-slate-800">{user?.name}</strong></span>
          <button onClick={onLogout} className="flex items-center gap-1.5 text-sm bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium cursor-pointer">
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="text-indigo-100 text-sm font-medium">Total Saldo</span>
              <Wallet size={22} className="text-indigo-200" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold">{formatRupiah(summary.totalBalance)}</h2>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-500 text-sm font-medium">Total Pemasukan</span>
              <ArrowUpCircle size={22} className="text-emerald-500" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-emerald-600">{formatRupiah(summary.totalIncome)}</h2>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-center mb-2">
              <span className="text-slate-500 text-sm font-medium">Total Pengeluaran</span>
              <ArrowDownCircle size={22} className="text-rose-500" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-rose-600">{formatRupiah(summary.totalExpense)}</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h3 className="font-bold text-slate-800 mb-4">{editId ? 'Edit Transaksi' : 'Tambah Transaksi Baru'}</h3>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Judul</label>
                <input type="text" required placeholder="Contoh: Gaji / Beli Makan" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Nominal (Rp)</label>
                  <input type="number" required min="1" placeholder="50000" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tipe</label>
                  <select className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500 bg-white" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option value="income">Pemasukan (+)</option>
                    <option value="expense">Pengeluaran (-)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori</label>
                  <input type="text" required placeholder="Gaji, Makan, Tagihan" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tanggal</label>
                  <input type="date" required className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg text-sm flex items-center justify-center gap-1.5 cursor-pointer">
                  <Plus size={16} /> {editId ? 'Simpan Perubahan' : 'Tambah Transaksi'}
                </button>
                {editId && (
                  <button type="button" onClick={() => { setEditId(null); setForm({ title: '', amount: '', type: 'income', category: 'Gaji', date: new Date().toISOString().split('T')[0] }); }} className="px-3 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-medium cursor-pointer">
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4">Riwayat Transaksi</h3>
            <TransactionList transactions={transactions} formatRupiah={formatRupiah} onEdit={handleEdit} onDelete={handleDelete} />
          </div>
        </div>
      </main>
    </div>
  );
}
