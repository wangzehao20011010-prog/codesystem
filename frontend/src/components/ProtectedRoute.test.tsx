// @ts-nocheck
import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuthStore } from '../stores/authStore';

describe('ProtectedRoute', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, isAuthenticated: false, token: null });
    try { localStorage.clear(); } catch {}
  });

  it('redirects to /login when not authenticated', () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <div>OK</div>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<div>LOGIN</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('LOGIN')).toBeInTheDocument();
  });

  it('renders children when authenticated with allowed role', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: { id: '1', username: 'stu', role: 'student', email: 'e@example.com', createdAt: new Date().toISOString() },
      token: 't',
    });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <div>OK</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('OK')).toBeInTheDocument();
  });

  it('redirects to role-based page when role not allowed', () => {
    useAuthStore.setState({
      isAuthenticated: true,
      user: { id: '2', username: 't', role: 'teacher', email: 't@example.com', createdAt: new Date().toISOString() },
      token: 'tt',
    });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <div>OK</div>
              </ProtectedRoute>
            }
          />
          <Route path="/teacher" element={<div>TEACHER</div>} />
          <Route path="/dashboard" element={<div>DASHBOARD</div>} />
        </Routes>
      </MemoryRouter>
    );

    // teacher should redirect to /teacher according to component logic
    expect(screen.getByText('TEACHER')).toBeInTheDocument();
  });
});