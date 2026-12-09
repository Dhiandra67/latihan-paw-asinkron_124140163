"use client";

import { useEffect, useRef, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
const MIN = 50;
const MAKS = 4000 + 100 * 3; // A = 3 (digit terakhir NIM 124140163)
const KATEGORI = ["akademik", "kegiatan", "beasiswa", "lainnya"];

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState(false); // true bila ada ringkasan dari AI
  const [poin, setPoin] = useState(""); // satu poin per baris, bisa diedit
  const [kategori, setKategori] = useState(KATEGORI[3]);
  const kendali = useRef(null);

  // Hentikan permintaan yang masih jalan bila halaman ditinggalkan.
  useEffect(() => () => kendali.current?.abort(), []);

  async function ringkas() {
    const k = new AbortController();
    kendali.current = k;
    setMemuat(true);
    setGalat("");
    setHasil(false);
    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: k.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      setPoin(data.poin.join("\n"));
      setKategori(data.kategori);
      setHasil(true);
    } catch (e) {
      if (e.name === "AbortError") return; // dibatalkan pengguna, bukan galat
      if (e.message === "502" || e.message === "503") {
        setGalat("Layanan AI sedang bermasalah. Coba lagi beberapa saat lagi.");
      } else if (e.message === "422") {
        setGalat(`Teks harus ${MIN} sampai ${MAKS} karakter.`);
      } else {
        setGalat("Tidak dapat terhubung ke server. Pastikan FastAPI berjalan, lalu coba lagi.");
      }
    } finally {
      if (kendali.current === k) setMemuat(false);
    }
  }

  return (
    <main>
      <h1>Ringkas pengumuman</h1>

      <label htmlFor="teks">Teks pengumuman</label>
      <textarea
        id="teks"
        rows={8}
        maxLength={MAKS}
        value={teks}
        onChange={(e) => setTeks(e.target.value)}
      />
      <p>{teks.length} / {MAKS} karakter (minimal {MIN})</p>

      <button type="button" onClick={ringkas} disabled={memuat || teks.trim().length < MIN}>
        Ringkas
      </button>
      {memuat && (
        <button type="button" onClick={() => kendali.current?.abort()}>
          Batalkan
        </button>
      )}

      {memuat && <p role="status">Meringkas, biasanya 5 sampai 15 detik...</p>}
      {galat && <p role="alert">{galat}</p>}

      {hasil && (
        <section aria-label="Hasil ringkasan">
          <p><span className="label-ai">Dibuat AI</span> periksa sebelum dipakai</p>
          <label htmlFor="poin">Poin ringkasan (bisa diedit, satu poin per baris)</label>
          <textarea id="poin" rows={5} value={poin} onChange={(e) => setPoin(e.target.value)} />
          <label htmlFor="kategori">Kategori</label>
          <select id="kategori" value={kategori} onChange={(e) => setKategori(e.target.value)}>
            {KATEGORI.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </section>
      )}
    </main>
  );
}
