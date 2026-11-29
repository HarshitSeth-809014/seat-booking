import { useEffect, useState } from 'react';
const API = 'http://localhost:5000/api/shows/';

export default function SeatMap({ showId }) {
  const [show, setShow] = useState(null);
  const [picked, setPicked] = useState([]);
  const load = () => fetch(API + showId).then(r => r.json()).then(setShow);
  useEffect(() => { load(); }, [showId]);
  if (!show) return <p>Loading...</p>;

  const rows = [...new Set(show.seats.map(s => s.row))];
  const toggle = s => s.status === 'available' &&
    setPicked(p => p.includes(s._id) ? p.filter(x => x !== s._id) : [...p, s._id]);
  const total = show.seats.filter(s => picked.includes(s._id))
    .reduce((sum, s) => sum + s.type.price, 0);

  const book = async () => {
    const r = await fetch(API + showId + '/book', { method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ seatIds: picked, user: 'guest' }) });
    alert((await r.json()).msg); setPicked([]); load();
  };

  return (<div>
    <div style={{ textAlign: 'center' }}>SCREEN</div>
    {rows.map(row => <div key={row}>{row}{' '}
      {show.seats.filter(s => s.row === row).map(s => (
        <button key={s._id} onClick={() => toggle(s)}
          title={s.type.name + ' Rs ' + s.type.price}
          style={{ margin: 2, width: 32,
            background: s.status === 'booked' ? 'grey'
              : picked.includes(s._id) ? 'orange' : s.type.color }}>
          {s.number}</button>))}
    </div>)}
    <p>Total: Rs {total}</p>
    <button disabled={!picked.length} onClick={book}>Book</button>
  </div>);
}