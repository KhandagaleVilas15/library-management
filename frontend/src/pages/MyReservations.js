import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import './MyReservations.css';

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const response = await axios.get('/api/reservations/my-reservations');
      setReservations(response.data);
    } catch (error) {
      toast.error('Error fetching reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (reservationId) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) {
      return;
    }

    try {
      await axios.delete(`/api/reservations/${reservationId}`);
      toast.success('Reservation cancelled');
      fetchReservations();
    } catch (error) {
      toast.error('Failed to cancel reservation');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="my-reservations">
      <h1>My Reservations</h1>

      {reservations.length === 0 ? (
        <div className="no-reservations">You have no reservations</div>
      ) : (
        <div className="reservations-list">
          {reservations.map(reservation => (
            <div key={reservation._id} className="reservation-card">
              <div className="reservation-info">
                <h3>{reservation.book?.title}</h3>
                <p>by {reservation.book?.author}</p>
                <div className="reservation-meta">
                  <span>Queue Position: #{reservation.queuePosition}</span>
                  <span className={`status ${reservation.status}`}>
                    {reservation.status}
                  </span>
                </div>
                <p className="reserved-date">
                  Reserved on: {new Date(reservation.reservedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="reservation-actions">
                {reservation.status === 'pending' && (
                  <button
                    className="btn-cancel"
                    onClick={() => handleCancel(reservation._id)}
                  >
                    Cancel
                  </button>
                )}
                {reservation.status === 'available' && (
                  <button className="btn-primary">Pick Up</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReservations;

