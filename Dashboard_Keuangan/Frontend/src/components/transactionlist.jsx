import { Trash2, Edit3 } from 'lucide-react';

export default function TransactionList({ transactions, formatRupiah, onEdit, onDelete }) {
  if (transactions.length === 0) {
    return (
      <p className="text-center text-slate-400 py-10 text-sm">
        Belum ada transaksi tercatat. Silakan tambah transaksi pertamamu!
      </p>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {transactions.map((item) => {
        const isIncome = item.type === 'income';
        return (
          <div
            key={item.id}
            className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50 px-2 rounded-lg transition"
          >
            <div>
              <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                  {item.category}
                </span>
                <span className="text-xs text-slate-400">
                  {new Date(item.date).toLocaleDateString('id-ID')}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-4">
              <span className={`font-bold text-sm ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
                {isIncome ? '+' : '-'} {formatRupiah(item.amount)}
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onEdit(item)}
                  className="p-1.5 text-amber-500 hover:bg-amber-50 rounded-lg cursor-pointer"
                  title="Edit"
                >
                  <Edit3 size={16} />
                </button>
                <button
                  onClick={() => onDelete(item.id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                  title="Hapus"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
