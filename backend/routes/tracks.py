import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from models.database import get_db, Track
from models.schemas import TrackOut
from services.auth_utils import get_admin_user

router = APIRouter()


@router.get("/", response_model=List[TrackOut])
def list_tracks(
    genre: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """Public — returns all non-early-access tracks."""
    q = db.query(Track).filter(Track.is_early == False)
    if genre:
        q = q.filter(Track.genre == genre)
    return q.order_by(Track.release_date.desc()).all()


@router.get("/{track_id}", response_model=TrackOut)
def get_track(track_id: str, db: Session = Depends(get_db)):
    track = db.query(Track).filter(Track.id == track_id, Track.is_early == False).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    return track


# ── Admin CRUD ────────────────────────────────────────────────────────────────

class TrackCreate(TrackOut):
    pass

@router.post("/", response_model=TrackOut, dependencies=[Depends(get_admin_user)])
def create_track(body: dict, db: Session = Depends(get_db)):
    track = Track(id=str(uuid.uuid4()), **body)
    db.add(track)
    db.commit()
    db.refresh(track)
    return track


@router.patch("/{track_id}", response_model=TrackOut, dependencies=[Depends(get_admin_user)])
def update_track(track_id: str, body: dict, db: Session = Depends(get_db)):
    track = db.query(Track).filter(Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    for k, v in body.items():
        setattr(track, k, v)
    db.commit()
    db.refresh(track)
    return track


@router.delete("/{track_id}", dependencies=[Depends(get_admin_user)])
def delete_track(track_id: str, db: Session = Depends(get_db)):
    track = db.query(Track).filter(Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    db.delete(track)
    db.commit()
    return {"deleted": track_id}
