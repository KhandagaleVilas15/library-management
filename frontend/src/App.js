import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BookCatalog from './pages/BookCatalog';
import BookDetails from './pages/BookDetails';
import MyLoans from './pages/MyLoans';
import MyReservations from './pages/MyReservations';
import MyProfile from './pages/MyProfile';
import IssueReturn from './pages/IssueReturn';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import MemberManagement from './pages/MemberManagement';
import Settings from './pages/Settings';
import HelpSupport from './pages/HelpSupport';
import Fines from './pages/Fines';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route
              path="/*"
              element={
                <PrivateRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/books" element={<BookCatalog />} />
                      <Route path="/books/:id" element={<BookDetails />} />
                      <Route path="/my-loans" element={<MyLoans />} />
                      <Route path="/my-reservations" element={<MyReservations />} />
                      <Route path="/my-profile" element={<MyProfile />} />
                      <Route path="/fines" element={<Fines />} />
                      <Route path="/issue-return" element={<IssueReturn />} />
                      <Route path="/inventory" element={<Inventory />} />
                      <Route path="/reports" element={<Reports />} />
                      <Route path="/members" element={<MemberManagement />} />
                      <Route path="/settings" element={<Settings />} />
                      <Route path="/help" element={<HelpSupport />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Layout>
                </PrivateRoute>
              }
            />
          </Routes>
          <ToastContainer position="top-right" autoClose={3000} />
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

