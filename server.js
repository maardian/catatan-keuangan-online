const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Koneksi database
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'catatan_db'
});

db.connect(err=>{
  if(err) console.log('DB connection error:', err);
  else console.log('Database connected!');
});

// Login
app.post('/login', (req,res)=>{
  const {username,password} = req.body;
  db.query('SELECT * FROM users WHERE username=? AND password=?',[username,password],(err,result)=>{
    if(err) return res.json({success:false,msg:'DB error'});
    if(result.length>0) res.json({success:true,user:result[0]});
    else res.json({success:false,msg:'Username/Password salah'});
  });
});

// Tambah user
app.post('/users',(req,res)=>{
  const {username,password,role} = req.body;
  db.query('INSERT INTO users(username,password,role) VALUES(?,?,?)',[username,password,role],(err,result)=>{
    if(err) return res.json({success:false,msg:'Gagal tambah user'});
    res.json({success:true,msg:'User berhasil ditambahkan'});
  });
});

// Input transaksi
app.post('/transactions',(req,res)=>{
  const {user_id,keterangan,tipe,jumlah,tanggal} = req.body;
  db.query('INSERT INTO transactions(user_id,keterangan,tipe,jumlah,tanggal) VALUES(?,?,?,?,?)',
    [user_id,keterangan,tipe,jumlah,tanggal],(err,result)=>{
      if(err) return res.json({success:false,msg:'Gagal tambah transaksi'});
      res.json({success:true,msg:'Transaksi berhasil ditambahkan'});
    });
});

// Hapus transaksi
app.delete('/transactions/:id',(req,res)=>{
  const id = req.params.id;
  db.query('DELETE FROM transactions WHERE id=?',[id],(err,result)=>{
    if(err) return res.json({success:false,msg:'Gagal hapus transaksi'});
    res.json({success:true,msg:'Transaksi berhasil dihapus'});
  });
});

// Riwayat transaksi
app.get('/transactions',(req,res)=>{
  db.query('SELECT t.*, u.username FROM transactions t LEFT JOIN users u ON t.user_id=u.id ORDER BY t.id DESC',(err,result)=>{
    if(err) return res.json([]);
    res.json(result);
  });
});

// Saldo
app.get('/saldo',(req,res)=>{
  db.query('SELECT id,username,role FROM users',(err,users)=>{
    if(err) return res.json({users:[],total:0});
    db.query('SELECT * FROM transactions',(err2,txs)=>{
      if(err2) return res.json({users:[],total:0});
      let total = 0;
      const userSaldo = users.map(u=>{
        const saldo = txs.filter(t=>t.user_id===u.id).reduce((acc,t)=>{
          return t.tipe==='masuk'?acc+t.jumlah:acc-t.jumlah;
        },0);
        total += saldo;
        return {...u,saldo};
      });
      res.json({users:userSaldo,total});
    });
  });
});

// Jalankan server
app.listen(3000,()=>console.log('Server running di http://localhost:3000'));
