// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)

"use client";

import { useEffect, useState } from "react";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [pesan, setPesan] = useState("Memuat data...");
  const [form, setForm] = useState({
    kode: "",
    nama: "",
    sks: ""
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Gagal mengambil data mata kuliah");
        }
        return response.json();
      })
      .then((data) => {
        setMatkul(data);
        setPesan("");
      })
      .catch((error) => {
        setPesan(error.message);
      });
  }, []);

async function tambahMatkul(e) {
  e.preventDefault();

  setErrors({});
  setPesan("");

  try {
    const response = await fetch("http://localhost:8000/matkul", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...form,
        sks: Number(form.sks)
      })
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 422) {
        const errorBaru = {};

        data.detail.forEach((err) => {
          const kolom = err.loc[err.loc.length - 1];
          errorBaru[kolom] = err.msg;
        });

        setErrors(errorBaru);
      } else {
        setPesan(data.detail || "Terjadi kesalahan");
      }
      return;
    }

    setPesan("Mata kuliah berhasil ditambahkan!");

    setForm({
      kode: "",
      nama: "",
      sks: ""
    });

    const hasil = await fetch("http://localhost:8000/matkul");
    setMatkul(await hasil.json());

  } catch (error) {
    setPesan("Gagal menghubungi server API");
  }
}

  return (
    <main>
      <h1>Daftar Mata Kuliah KRS</h1>

      <h2>Tambah Mata Kuliah</h2>

<form onSubmit={tambahMatkul}>
  <div>
    <label>Kode Mata Kuliah</label><br />
    <input
      value={form.kode}
      onChange={(e) =>
        setForm({ ...form, kode: e.target.value })
      }
    />
    <p style={{ color: "red" }}>{errors.kode}</p>
  </div>

  <div>
    <label>Nama Mata Kuliah</label><br />
    <input
      value={form.nama}
      onChange={(e) =>
        setForm({ ...form, nama: e.target.value })
      }
    />
    <p style={{ color: "red" }}>{errors.nama}</p>
  </div>

  <div>
    <label>SKS</label><br />
    <input
      type="number"
      value={form.sks}
      onChange={(e) =>
        setForm({ ...form, sks: e.target.value })
      }
    />
    <p style={{ color: "red" }}>{errors.sks}</p>
  </div>

  <button type="submit">Tambah Mata Kuliah</button>
</form>

      {pesan && <p role="alert">{pesan}</p>}

      {matkul.map((item) => (
        <article key={item.kode}>
          <h3>{item.nama}</h3>
          <p>Kode: {item.kode}</p>
          <p>SKS: {item.sks}</p>
        </article>
      ))}
    </main>
  );
}

