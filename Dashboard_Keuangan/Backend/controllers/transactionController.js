const pool = require('../db');

// 1. Ambil semua transaksi & ringkasan saldo milik user yang sedang login
exports.getTransactions = async (req, res) => {
  try {
    const userId = req.user.id;
    const transactions = await pool.query(
      'SELECT * FROM transactions WHERE user_id = $1 ORDER BY date DESC, id DESC',
      [userId]
    );

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.rows.forEach((item) => {
      if (item.type === 'income') {
        totalIncome += parseFloat(item.amount);
      } else {
        totalExpense += parseFloat(item.amount);
      }
    });

    res.json({
      summary: {
        totalBalance: totalIncome - totalExpense,
        totalIncome,
        totalExpense,
      },
      transactions: transactions.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 2. Tambah transaksi baru (pemasukan/pengeluaran)
exports.createTransaction = async (req, res) => {
  const { title, amount, type, category, date } = req.body;
  const userId = req.user.id;

  try {
    const newTransaction = await pool.query(
      'INSERT INTO transactions (user_id, title, amount, type, category, date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [userId, title, amount, type, category, date]
    );
    res.status(201).json(newTransaction.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 3. Edit transaksi berdasarkan ID
exports.updateTransaction = async (req, res) => {
  const { id } = req.params;
  const { title, amount, type, category, date } = req.body;
  const userId = req.user.id;

  try {
    const updated = await pool.query(
      'UPDATE transactions SET title = $1, amount = $2, type = $3, category = $4, date = $5 WHERE id = $6 AND user_id = $7 RETURNING *',
      [title, amount, type, category, date, id, userId]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan!' });
    }
    res.json(updated.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// 4. Hapus transaksi berdasarkan ID
exports.deleteTransaction = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const deleted = await pool.query(
      'DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING *',
      [id, userId]
    );

    if (deleted.rows.length === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan!' });
    }
    res.json({ message: 'Transaksi berhasil dihapus!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
