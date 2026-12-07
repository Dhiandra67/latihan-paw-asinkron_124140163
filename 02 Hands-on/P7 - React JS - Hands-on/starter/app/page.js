// TODO 1.2: tampilkan 3 + (A mod 3) KartuMatkul dengan map dan key
// TODO 2: tombol Ambil mata kuliah, total SKS di atas, batas 20 + B SKS (butuh "use client")
// TODO 3: ganti array tetap dengan data dari /matkul.json (useEffect, teks memuat, pesan gagal)

"use client";

import { useEffect, useState } from "react";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [pesan, setPesan] = useState("Memuat data...");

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

  return (
    <main>
      <h1>Daftar Mata Kuliah KRS</h1>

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

