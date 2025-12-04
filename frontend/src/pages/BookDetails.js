import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FiBook, FiStar } from 'react-icons/fi';
import './BookDetails.css';

const BookDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reserving, setReserving] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  useEffect(() => {
    fetchBookDetails();
  }, [id]);

  const fetchBookDetails = async () => {
    try {
      const response = await axios.get(`/api/books/${id}`);
      setBook(response.data.book);
      setRelatedBooks(response.data.relatedBooks || []);
    } catch (error) {
      toast.error('Error loading book details');
      navigate('/books');
    } finally {
      setLoading(false);
    }
  };

  const handleReserve = async () => {
    try {
      setReserving(true);
      await axios.post('/api/reservations', { bookId: id });
      toast.success('Book reserved successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reserve book');
    } finally {
      setReserving(false);
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/books/${id}/reviews`, review);
      toast.success('Review added successfully!');
      setReview({ rating: 5, comment: '' });
      fetchBookDetails();
    } catch (error) {
      toast.error('Failed to add review');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!book) {
    return <div className="no-results">Book not found</div>;
  }

  return (
    <div className="book-details">
      <div className="book-details-main">
        <div className="book-cover-large">
          {book.coverImage ? (
            <img src={book.coverImage} alt={book.title} />
          ) : (
            <FiBook size={120} />
          )}
        </div>

        <div className="book-info-main">
          <h1>{book.title}</h1>
          <p className="author">by {book.author}</p>

          <div className="book-meta-info">
            <div className="meta-item">
              <strong>ISBN:</strong> {book.isbn}
            </div>
            <div className="meta-item">
              <strong>Publisher:</strong> {book.publisher || 'N/A'}
            </div>
            <div className="meta-item">
              <strong>Published:</strong>{' '}
              {book.publicationDate
                ? new Date(book.publicationDate).getFullYear()
                : 'N/A'}
            </div>
            <div className="meta-item">
              <strong>Pages:</strong> {book.pages || 'N/A'}
            </div>
            <div className="meta-item">
              <strong>Language:</strong> {book.language}
            </div>
            <div className="meta-item">
              <strong>Genre:</strong> {book.genre?.join(', ') || 'N/A'}
            </div>
          </div>

          <div className="availability">
            <span className={`status ${book.availableCopies > 0 ? 'available' : 'unavailable'}`}>
              {book.availableCopies > 0
                ? `${book.availableCopies} copies available`
                : 'Currently unavailable'}
            </span>
            {book.rating?.average > 0 && (
              <div className="rating-display">
                <FiStar fill="#f59e0b" color="#f59e0b" />
                <span>{book.rating.average.toFixed(1)}</span>
                <span className="rating-count">({book.rating.count} reviews)</span>
              </div>
            )}
          </div>

          <div className="book-actions">
            {book.availableCopies > 0 ? (
              <button className="btn-primary">Request Issue</button>
            ) : (
              <button
                className="btn-secondary"
                onClick={handleReserve}
                disabled={reserving}
              >
                {reserving ? 'Reserving...' : 'Reserve Book'}
              </button>
            )}
            <button className="btn-outline">Add to Wishlist</button>
          </div>

          {book.description && (
            <div className="description">
              <h3>Description</h3>
              <p>{book.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="reviews-section">
        <h2>Reviews</h2>
        <form onSubmit={handleAddReview} className="review-form">
          <div className="form-group">
            <label>Rating</label>
            <select
              value={review.rating}
              onChange={(e) => setReview({ ...review, rating: parseInt(e.target.value) })}
            >
              {[5, 4, 3, 2, 1].map(r => (
                <option key={r} value={r}>{r} stars</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Comment</label>
            <textarea
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              rows="4"
            />
          </div>
          <button type="submit" className="btn-primary">Submit Review</button>
        </form>

        <div className="reviews-list">
          {book.reviews?.length > 0 ? (
            book.reviews.map((review, index) => (
              <div key={index} className="review-item">
                <div className="review-header">
                  <strong>{review.user?.name || 'Anonymous'}</strong>
                  <div className="review-rating">
                    {'★'.repeat(review.rating)}
                  </div>
                </div>
                {review.comment && <p>{review.comment}</p>}
              </div>
            ))
          ) : (
            <p>No reviews yet. Be the first to review!</p>
          )}
        </div>
      </div>

      {relatedBooks.length > 0 && (
        <div className="related-books">
          <h2>Related Books</h2>
          <div className="related-books-grid">
            {relatedBooks.map(relatedBook => (
              <div
                key={relatedBook._id}
                className="related-book-card"
                onClick={() => navigate(`/books/${relatedBook._id}`)}
              >
                <div className="book-cover-small">
                  {relatedBook.coverImage ? (
                    <img src={relatedBook.coverImage} alt={relatedBook.title} />
                  ) : (
                    <FiBook size={32} />
                  )}
                </div>
                <h4>{relatedBook.title}</h4>
                <p>{relatedBook.author}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BookDetails;

