import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from './App';
import WorkerCard from './components/WorkerCard';
import StarRating from './components/StarRating';
import { workers, categories } from './data/mockData';

beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
});

const renderWithRouter = (route: string) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <AppRoutes />
    </MemoryRouter>
  );

describe('App routing', () => {
  test('renders landing page at /', () => {
    renderWithRouter('/');
    expect(screen.getByText(/Find Skilled Workers/i)).toBeInTheDocument();
  });

  test('renders worker list page at /workers', () => {
    renderWithRouter('/workers');
    // The heading "Find Workers" appears in the page - use getAllByText and check first
    const headings = screen.getAllByText(/Find Workers/i);
    expect(headings.length).toBeGreaterThan(0);
    expect(screen.getByPlaceholderText(/Search by name/i)).toBeInTheDocument();
  });

  test('renders service request page at /request', () => {
    renderWithRouter('/request');
    expect(screen.getByText(/Book a Service/i)).toBeInTheDocument();
    expect(screen.getByText(/Your Information/i)).toBeInTheDocument();
  });

  test('renders customer dashboard at /dashboard/customer', () => {
    renderWithRouter('/dashboard/customer');
    expect(screen.getByText(/My Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Bookings/i)).toBeInTheDocument();
  });

  test('renders worker dashboard at /dashboard/worker', () => {
    renderWithRouter('/dashboard/worker');
    expect(screen.getByText(/Welcome back, Rajesh!/i)).toBeInTheDocument();
  });

  test('renders worker profile page for a valid worker', () => {
    renderWithRouter('/worker/w1');
    // Multiple instances of name due to nav/breadcrumb
    const names = screen.getAllByText('Rajesh Kumar');
    expect(names.length).toBeGreaterThan(0);
    expect(screen.getByText(/Master electrician/i)).toBeInTheDocument();
  });

  test('renders not found for invalid worker', () => {
    renderWithRouter('/worker/invalid-id');
    expect(screen.getByText(/Worker not found/i)).toBeInTheDocument();
  });
});

describe('WorkerCard component', () => {
  test('renders worker name', () => {
    render(
      <MemoryRouter>
        <WorkerCard worker={workers[0]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Rajesh Kumar')).toBeInTheDocument();
  });

  test('shows hourly rate', () => {
    render(
      <MemoryRouter>
        <WorkerCard worker={workers[0]} />
      </MemoryRouter>
    );
    expect(screen.getByText(/₹500/)).toBeInTheDocument();
  });

  test('shows availability indicator when available', () => {
    const available = workers.find(w => w.available)!;
    const { container } = render(
      <MemoryRouter>
        <WorkerCard worker={available} />
      </MemoryRouter>
    );
    expect(container.querySelector('.bg-emerald-500')).toBeInTheDocument();
  });

  test('shows skill badges', () => {
    render(
      <MemoryRouter>
        <WorkerCard worker={workers[0]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Wiring')).toBeInTheDocument();
    expect(screen.getByText('Panel Upgrade')).toBeInTheDocument();
  });
});

describe('StarRating component', () => {
  test('renders rating value', () => {
    render(<StarRating rating={4.5} />);
    expect(screen.getByText('4.5')).toBeInTheDocument();
  });

  test('renders review count when provided', () => {
    render(<StarRating rating={4.5} reviewCount={100} />);
    expect(screen.getByText('(100)')).toBeInTheDocument();
  });

  test('does not show value when showValue is false', () => {
    render(<StarRating rating={4.5} showValue={false} />);
    expect(screen.queryByText('4.5')).not.toBeInTheDocument();
  });
});

describe('Landing page sections', () => {
  test('renders category cards', () => {
    renderWithRouter('/');
    // Each category appears in both the categories section and footer
    const electricianEls = screen.getAllByText('Electrician');
    expect(electricianEls.length).toBeGreaterThan(0);
    const plumberEls = screen.getAllByText('Plumber');
    expect(plumberEls.length).toBeGreaterThan(0);
  });

  test('renders how it works section', () => {
    renderWithRouter('/');
    expect(screen.getByText(/How KaamConnect Works/i)).toBeInTheDocument();
    expect(screen.getByText(/Search & Browse/i)).toBeInTheDocument();
    expect(screen.getByText(/Book Instantly/i)).toBeInTheDocument();
    expect(screen.getByText(/Get It Done/i)).toBeInTheDocument();
  });

  test('renders featured workers section', () => {
    renderWithRouter('/');
    expect(screen.getByText(/Featured Professionals/i)).toBeInTheDocument();
  });

  test('renders stats section', () => {
    renderWithRouter('/');
    // 50,000+ appears both in hero badge and stats bar
    const statElements = screen.getAllByText(/50,000\+/);
    expect(statElements.length).toBeGreaterThan(0);
    expect(screen.getByText(/Active Workers/i)).toBeInTheDocument();
  });
});

describe('Mock data integrity', () => {
  test('all workers have required fields', () => {
    workers.forEach((w) => {
      expect(w.id).toBeTruthy();
      expect(w.name).toBeTruthy();
      expect(w.category).toBeTruthy();
      expect(w.rating).toBeGreaterThan(0);
      expect(w.rating).toBeLessThanOrEqual(5);
      expect(w.hourlyRate).toBeGreaterThan(0);
      expect(w.skills.length).toBeGreaterThan(0);
    });
  });

  test('all categories have required fields', () => {
    categories.forEach((c) => {
      expect(c.id).toBeTruthy();
      expect(c.name).toBeTruthy();
      expect(c.workerCount).toBeGreaterThan(0);
    });
  });
});
