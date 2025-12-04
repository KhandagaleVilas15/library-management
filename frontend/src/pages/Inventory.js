import React, { useState, useEffect } from 'react';
import { inventoryService } from '../services';
import { toast } from 'react-toastify';
import './Inventory.css';

const Inventory = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    totalCopies: 1,
    genre: [],
    category: '',
    description: '',
    shelfLocation: '',
    autoFill: true
  });

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const response = await inventoryService.getInventoryBooks();
      setBooks(response.books || []);
    } catch (error) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await inventoryService.addBook(formData);
      toast.success('Book added successfully');
      setShowAddForm(false);
      setFormData({
        title: '',
        author: '',
        isbn: '',
        totalCopies: 1,
        genre: [],
        category: '',
        description: '',
        shelfLocation: '',
        autoFill: true
      });
      loadBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add book');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkLost = async (bookId) => {
    if (!window.confirm('Mark this book as lost?')) return;
    try {
      await inventoryService.markBookAsLost(bookId);
      toast.success('Book marked as lost');
      loadBooks();
    } catch (error) {
      toast.error('Failed to update book');
    }
  };

  const handleMarkDamaged = async (bookId) => {
    if (!window.confirm('Mark this book as damaged?')) return;
    try {
      await inventoryService.markBookAsDamaged(bookId);
      toast.success('Book marked as damaged');
      loadBooks();
    } catch (error) {
      toast.error('Failed to update book');
    }
  };

  return (
    <div className="inventory">
      <div className="inventory-header">
        <h1>Inventory Management</h1>
        <button className="btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
          {showAddForm ? 'Cancel' : 'Add New Book'}
        </button>
      </div>

      {showAddForm && (
        <div className="add-book-form">
          <h2>Add New Book</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>ISBN *</label>
                <input
                  type="text"
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Auto-fill from ISBN</label>
                <input
                  type="checkbox"
                  checked={formData.autoFill}
                  onChange={(e) => setFormData({ ...formData, autoFill: e.target.checked })}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Author *</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Total Copies *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.totalCopies}
                  onChange={(e) => setFormData({ ...formData, totalCopies: parseInt(e.target.value) })}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Shelf Location</label>
              <input
                type="text"
                value={formData.shelfLocation}
                onChange={(e) => setFormData({ ...formData, shelfLocation: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows="4"
              />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Adding...' : 'Add Book'}
            </button>
          </form>
        </div>
      )}

      <div className="books-list">
        {loading && !showAddForm ? (
          <div className="loading">Loading books...</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Total Copies</th>
                <th>Available</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {books.map((book) => (
                <tr key={book._id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.isbn}</td>
                  <td>{book.totalCopies}</td>
                  <td>{book.availableCopies}</td>
                  <td>
                    <span className={`status ${book.status}`}>{book.status}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="btn-small btn-warning"
                        onClick={() => handleMarkLost(book._id)}
                        disabled={book.status === 'lost'}
                      >
                        Mark Lost
                      </button>
                      <button
                        className="btn-small btn-danger"
                        onClick={() => handleMarkDamaged(book._id)}
                        disabled={book.status === 'damaged'}
                      >
                        Mark Damaged
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Inventory;

