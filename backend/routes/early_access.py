from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from models.database import get_db, Track
from models.schemas import EarlyTrackOut
from services.auth_utils import get_early_access_user
from models.database import User

router = APIRouter()


@router.get("/tracks", response_model=List[EarlyTrackOut])
def early_tracks(
    db: Session = Depends(get_db),
    current: User = Depends(get_early_access_user),
):
    """Returns sneak peek tracks — early access & admin only."""
    tracks = db.query(Track).filter(Track.is_early == True).order_by(Track.release_date.desc()).all()
    return [
        EarlyTrackOut(
            id=t.id,
            title=t.title,
            genre=t.genre,
            duration=t.duration,
            audio_url=t.audio_url or "",
            cover_url=t.cover_url,
            teaser_note=None,
        )
        for t in tracks
    ]


@router.get("/tracks/{track_id}", response_model=EarlyTrackOut)
def get_early_track(
    track_id: str,
    db: Session = Depends(get_db),
    current: User = Depends(get_early_access_user),
):
    track = db.query(Track).filter(Track.id == track_id, Track.is_early == True).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    return EarlyTrackOut(
        id=track.id,
        title=track.title,
        genre=track.genre,
        duration=track.duration,
        audio_url=track.audio_url or "",
        cover_url=track.cover_url,
        teaser_note=None,
    )
