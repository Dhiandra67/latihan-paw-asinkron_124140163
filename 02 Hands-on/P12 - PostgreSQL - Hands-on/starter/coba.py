from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    if db.scalar(select(Matkul).where(Matkul.kode == "IF25-21030")) is None:
        db.add(Matkul(kode="IF25-21030", nama="Sistem Operasi", sks=3))
        db.commit()

    if db.scalar(select(Matkul).where(Matkul.kode == "IF25-21040")) is None:
        db.add(Matkul(kode="IF25-21040", nama="Struktur Data", sks=3))
        # db.commit()

    hasil = db.scalars(
        select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    ).all()

    for m in hasil:
        print(m.kode, m.nama, m.sks)