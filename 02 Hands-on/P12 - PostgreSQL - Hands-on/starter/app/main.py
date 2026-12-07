from fastapi import Depends, FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(..., min_length=1, max_length=12)
    nama: str = Field(..., min_length=1)
    sks: int = Field(..., ge=1, le=6)


class MatkulOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    kode: str
    nama: str
    sks: int


def cari_matkul(db: Session, kode: str) -> Matkul:
    matkul = db.scalar(select(Matkul).where(Matkul.kode == kode))
    if matkul is None:
        raise HTTPException(status_code=404, detail="Matkul tidak ditemukan")
    return matkul


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar_matkul(
    sks: int | None = None,
    batas: int = Query(default=8, gt=1),
    db: Session = Depends(get_db),
):
    stmt = select(Matkul).order_by(Matkul.id)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    return db.scalars(stmt.limit(batas)).all()


@app.get("/matkul/{kode}", response_model=MatkulOut)
def detail_matkul(kode: str, db: Session = Depends(get_db)):
    return cari_matkul(db, kode)


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah_matkul(matkul: MatkulIn, db: Session = Depends(get_db)):
    if db.scalar(select(Matkul).where(Matkul.kode == matkul.kode)):
        raise HTTPException(status_code=409, detail="Kode matkul sudah ada")
    baru = Matkul(**matkul.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru


@app.put("/matkul/{kode}", response_model=MatkulOut)
def ubah_matkul(kode: str, data: MatkulIn, db: Session = Depends(get_db)):
    matkul = cari_matkul(db, kode)
    if data.kode != kode and db.scalar(select(Matkul).where(Matkul.kode == data.kode)):
        raise HTTPException(status_code=409, detail="Kode matkul sudah ada")
    matkul.kode, matkul.nama, matkul.sks = data.kode, data.nama, data.sks
    db.commit()
    db.refresh(matkul)
    return matkul


@app.delete("/matkul/{kode}", status_code=204)
def hapus_matkul(kode: str, db: Session = Depends(get_db)):
    matkul = cari_matkul(db, kode)
    try:
        db.delete(matkul)
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Matkul masih dipakai di KRS")
    return Response(status_code=204)