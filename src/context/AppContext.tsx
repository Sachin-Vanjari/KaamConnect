import React, { createContext, useContext, useEffect, useState } from 'react';
import { categories, customers as initialCustomers, initialBookings } from '../data/mockData';
import { AuthRole, AuthUser, Booking, Customer, ServiceRequest, Worker, PaymentRecord, PaymentStatus } from '../types';

interface PendingLogin {
  role: AuthRole;
  identifier: string;
  otp: string;
  stage: 'code-sent';
}

interface WorkerRegistrationData {
  name: string;
  email: string;
  phone: string;
  password: string;
  category: string;
  skills: string;
  experience: string;
  hourlyRate: string;
  location: string;
  bio: string;
}

interface CustomerRegistrationData {
  name: string;
  email: string;
  password: string;
}

interface CustomerLoginData {
  email: string;
  password: string;
}

interface PendingWorkerRegistration {
  data: WorkerRegistrationData;
  otp: string;
  stage: 'code-sent';
}

interface AppContextValue {
  user: AuthUser | null;
  pendingLogin: PendingLogin | null;
  pendingRegistration: PendingWorkerRegistration | null;
  authError: string | null;
  categories: typeof categories;
  workers: Worker[];
  customers: Customer[];
  bookings: Booking[];
  paymentRecords: PaymentRecord[];
  loginStart: (role: AuthRole, identifier: string) => boolean;
  verifyOtp: (code: string) => boolean;
  registerCustomer: (customerData: CustomerRegistrationData) => boolean;
  loginCustomer: (credentials: CustomerLoginData) => boolean;
  registerWorkerStart: (workerData: WorkerRegistrationData) => boolean;
  verifyRegistrationOtp: (code: string) => boolean;
  logout: () => void;
  addBooking: (request: ServiceRequest, selectedWorkerId?: string) => Booking | null;
  updateBookingStatus: (bookingId: string, status: Booking['status']) => void;
  addBookingReview: (bookingId: string, rating: number, comment: string) => void;
  findWorkerById: (id: string) => Worker | undefined;
  createPayment: (paymentData: Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'>) => PaymentRecord;
  updatePaymentStatus: (paymentId: string, status: PaymentStatus) => void;
  getPaymentsByBooking: (bookingId: string) => PaymentRecord[];
  getCustomerById: (id: string) => Customer | undefined;
  acceptServiceRequest: (bookingId: string, workerId: string) => boolean;
  getPendingRequestsForWorker: (workerId: string) => Booking[];
}

const AppContext = createContext<AppContextValue | null>(null);

const loadFromStorage = <T,>(key: string, fallback: T) => {
  if (typeof window === 'undefined') {
    return fallback;
  }
  const saved = window.localStorage.getItem(key);
  return saved ? (JSON.parse(saved) as T) : fallback;
};

const AppProvider: React.FC<React.PropsWithChildren<{}>> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [pendingLogin, setPendingLogin] = useState<PendingLogin | null>(null);
  const [pendingRegistration, setPendingRegistration] = useState<PendingWorkerRegistration | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [workers, setWorkers] = useState<Worker[]>(() => loadFromStorage('kaamconnect.workers', []));
  const [customers, setCustomers] = useState<Customer[]>(() => loadFromStorage('kaamconnect.customers', initialCustomers));
  const [bookings, setBookings] = useState<Booking[]>(() => loadFromStorage('kaamconnect.bookings', initialBookings));
  const [paymentRecords, setPaymentRecords] = useState<PaymentRecord[]>(() => loadFromStorage('kaamconnect.payments', []));

  useEffect(() => {
    window.localStorage.setItem('kaamconnect.workers', JSON.stringify(workers));
  }, [workers]);

  useEffect(() => {
    window.localStorage.setItem('kaamconnect.customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    window.localStorage.setItem('kaamconnect.bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    window.localStorage.setItem('kaamconnect.payments', JSON.stringify(paymentRecords));
  }, [paymentRecords]);

  const findWorkerById = (id: string) => workers.find((worker) => worker.id === id);

  const findWorkerByIdentifier = (identifier: string) =>
    workers.find(
      (worker) =>
        worker.phone === identifier || worker.email.toLowerCase() === identifier.toLowerCase(),
    );

  const findCustomerByIdentifier = (identifier: string) =>
    customers.find(
      (customer) =>
        customer.phone === identifier ||
        customer.email.toLowerCase() === identifier.toLowerCase(),
    );

  const registerCustomer = (data: CustomerRegistrationData) => {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedPassword = data.password.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (trimmedName.length < 3) {
      setAuthError('Please enter a valid name.');
      return false;
    }

    if (!emailPattern.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return false;
    }

    if (trimmedPassword.length < 8 || !/[A-Za-z]/.test(trimmedPassword) || !/\d/.test(trimmedPassword)) {
      setAuthError('Password must be at least 8 characters and include letters and numbers.');
      return false;
    }

    const existingCustomer = customers.find((customer) => customer.email.toLowerCase() === trimmedEmail);
    const existingWorker = workers.find((worker) => worker.email.toLowerCase() === trimmedEmail);

    if (existingCustomer || existingWorker) {
      setAuthError('An account already exists with this email address.');
      return false;
    }

    const newCustomer: Customer = {
      id: `c${Date.now()}`,
      name: trimmedName,
      avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(trimmedName)}&backgroundColor=ffdfbf`,
      email: trimmedEmail,
      phone: '',
      registeredAt: new Date().toISOString(),
      password: trimmedPassword,
    };

    setCustomers((current) => [...current, newCustomer]);
    setUser({
      role: 'customer',
      id: newCustomer.id,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: '',
      avatar: newCustomer.avatar,
    });
    setAuthError(null);
    return true;
  };

  const loginCustomer = (credentials: CustomerLoginData) => {
    const trimmedEmail = credentials.email.trim().toLowerCase();
    const trimmedPassword = credentials.password.trim();

    if (!trimmedEmail) {
      setAuthError('Please enter your email address.');
      return false;
    }

    if (!trimmedPassword) {
      setAuthError('Please enter your password.');
      return false;
    }

    const customer = customers.find((item) => item.email.toLowerCase() === trimmedEmail);
    if (!customer) {
      setAuthError('No customer account found with this email.');
      return false;
    }

    if (customer.password !== trimmedPassword) {
      setAuthError('Incorrect password. Please try again.');
      return false;
    }

    setUser({
      role: 'customer',
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      avatar: customer.avatar,
    });
    setPendingLogin(null);
    setPendingRegistration(null);
    setAuthError(null);
    return true;
  };

  const loginStart = (role: AuthRole, identifier: string) => {
    const trimmed = identifier.trim();
    if (!trimmed) {
      setAuthError('Please enter email or phone number.');
      return false;
    }

    if (role === 'worker') {
      const worker = findWorkerByIdentifier(trimmed);
      if (!worker) {
        setAuthError('Worker not found. Please use your registered email or phone number.');
        return false;
      }
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setPendingLogin({ role, identifier: trimmed, otp, stage: 'code-sent' });
    setAuthError(null);
    return true;
  };

  const verifyOtp = (code: string) => {
    if (!pendingLogin) {
      setAuthError('Please request an OTP first.');
      return false;
    }
    if (code.trim() !== pendingLogin.otp) {
      setAuthError('Invalid OTP. Please try again.');
      return false;
    }

    const identifier = pendingLogin.identifier;
    if (pendingLogin.role === 'customer') {
      let customer = findCustomerByIdentifier(identifier);
      if (!customer) {
        customer = {
          id: `c${Date.now()}`,
          name: 'New Customer',
          email: identifier.includes('@') ? identifier : '',
          phone: identifier,
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=Customer${Date.now()}&backgroundColor=ffdfbf`,
        };
        setCustomers((current) => [...current, customer!]);
      }
      setUser({
        role: 'customer',
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        avatar: customer.avatar,
      });
    } else {
      const worker = findWorkerByIdentifier(identifier);
      if (!worker) {
        setAuthError('Worker not found. Please try again.');
        return false;
      }
      setUser({
        role: 'worker',
        id: worker.id,
        name: worker.name,
        email: worker.email,
        phone: worker.phone,
        avatar: worker.avatar,
      });
    }

    setPendingLogin(null);
    setAuthError(null);
    return true;
  };

  const registerWorkerStart = (data: WorkerRegistrationData) => {
    const trimmedName = data.name.trim();
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedPhone = data.phone.trim();
    const trimmedPassword = data.password.trim();
    const trimmedCategory = data.category.trim();
    const trimmedSkills = data.skills.trim();
    const trimmedBio = data.bio.trim();
    const trimmedLocation = data.location.trim();
    const hourlyRate = Number(data.hourlyRate);
    const experience = Number(data.experience);

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^\+?\d{10,15}$/;

    if (trimmedName.length < 3) {
      setAuthError('Please enter a valid name.');
      return false;
    }

    if (!emailPattern.test(trimmedEmail)) {
      setAuthError('Please enter a valid email address.');
      return false;
    }

    if (!phonePattern.test(trimmedPhone)) {
      setAuthError('Please enter a valid phone number.');
      return false;
    }

    if (trimmedPassword.length < 8 || !/[A-Za-z]/.test(trimmedPassword) || !/\d/.test(trimmedPassword)) {
      setAuthError('Password must be at least 8 characters and include letters and numbers.');
      return false;
    }

    if (!trimmedCategory) {
      setAuthError('Select the service type you offer.');
      return false;
    }

    if (!trimmedSkills) {
      setAuthError('Provide at least one skill.');
      return false;
    }

    if (!trimmedBio || trimmedBio.length < 10) {
      setAuthError('Describe your services in at least 10 characters.');
      return false;
    }

    if (!trimmedLocation) {
      setAuthError('Please enter your service location.');
      return false;
    }

    if (!Number.isFinite(hourlyRate) || hourlyRate <= 0) {
      setAuthError('Enter a valid hourly rate.');
      return false;
    }

    if (!Number.isFinite(experience) || experience < 0) {
      setAuthError('Enter valid experience in years.');
      return false;
    }

    const existingWorker = workers.find(
      (item) =>
        item.email.toLowerCase() === trimmedEmail || item.phone === trimmedPhone,
    );
    if (existingWorker) {
      setAuthError('A worker account already exists with this email or phone.');
      return false;
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    setPendingRegistration({
      data: {
        ...data,
        email: trimmedEmail,
        phone: trimmedPhone,
        password: trimmedPassword,
        category: trimmedCategory,
        skills: trimmedSkills,
        bio: trimmedBio,
        location: trimmedLocation,
      },
      otp,
      stage: 'code-sent',
    });
    setAuthError(null);
    return true;
  };

  const verifyRegistrationOtp = (code: string) => {
    if (!pendingRegistration) {
      setAuthError('Please submit your registration details first.');
      return false;
    }

    if (code.trim() !== pendingRegistration.otp) {
      setAuthError('Invalid OTP. Please try again.');
      return false;
    }

    const data = pendingRegistration.data;
    const existingWorker = findWorkerByIdentifier(data.phone) || findWorkerByIdentifier(data.email);
    if (existingWorker) {
      setAuthError('A registered account already exists with this phone or email.');
      return false;
    }

    const skills = data.skills
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean);

    const newWorker: Worker = {
      id: `w${Date.now()}`,
      name: data.name.trim(),
      avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(data.name.trim())}&backgroundColor=b6e3f4`,
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      category: data.category,
      rating: 0,
      reviewCount: 0,
      hourlyRate: Number(data.hourlyRate),
      experience: Number(data.experience),
      location: data.location.trim(),
      bio: data.bio.trim(),
      skills,
      available: true,
      completedJobs: 0,
      responseTime: 'Within 1 hour',
      languages: ['English'],
      verified: true,
      featured: false,
    };

    setWorkers((current) => [...current, newWorker]);
    setUser({
      role: 'worker',
      id: newWorker.id,
      name: newWorker.name,
      email: newWorker.email,
      phone: newWorker.phone,
      avatar: newWorker.avatar,
    });
    setPendingRegistration(null);
    setAuthError(null);
    return true;
  };

  const logout = () => {
    setUser(null);
    setPendingLogin(null);
    setPendingRegistration(null);
    setAuthError(null);
  };

  const addBooking = (request: ServiceRequest, selectedWorkerId?: string) => {
    if (!user || user.role !== 'customer') {
      return null;
    }

    const selectedWorker = selectedWorkerId ? findWorkerById(selectedWorkerId) : undefined;
    const matchedWorker =
      selectedWorker ||
      workers.find((worker) => worker.category === request.category && worker.available) ||
      workers.find((worker) => worker.category === request.category) ||
      workers[0];

    const categoryName =
      categories.find((cat) => cat.id === request.category)?.name || request.category;
    const amount = Math.max(0, Number(request.budget)) || matchedWorker?.hourlyRate || 0;
    const date = request.preferredDate || new Date().toISOString().slice(0, 10);
    const timeLabel =
      request.preferredTime === 'morning'
        ? 'Morning'
        : request.preferredTime === 'afternoon'
        ? 'Afternoon'
        : request.preferredTime === 'evening'
        ? 'Evening'
        : request.preferredTime;

    const booking: Booking = {
      id: `b${Date.now()}`,
      customerId: user.id,
      customerName: user.name,
      customerPhone: request.phone,
      customerEmail: request.email,
      workerId: matchedWorker?.id || 'unknown',
      workerName: matchedWorker?.name || 'Matched Professional',
      workerAvatar: matchedWorker?.avatar || 'https://api.dicebear.com/9.x/avataaars/svg?seed=Worker&backgroundColor=b6e3f4',
      category: categoryName,
      date,
      time: timeLabel,
      status: 'pending',
      amount,
      address: request.address,
      note: request.description,
      lastUpdate: new Date().toISOString(),
    };

    setBookings((current) => [booking, ...current]);
    return booking;
  };

  const updateBookingStatus = (bookingId: string, status: Booking['status']) => {
    setBookings((current) => {
      const booking = current.find((item) => item.id === bookingId);
      if (!booking) return current;

      if (status === 'completed' && booking.status === 'completed_pending_payment') {
        setWorkers((currentWorkers) =>
          currentWorkers.map((worker) =>
            worker.id === booking.workerId
              ? { ...worker, completedJobs: worker.completedJobs + 1 }
              : worker,
          ),
        );
      }

      return current.map((item) =>
        item.id === bookingId
          ? { ...item, status, lastUpdate: new Date().toISOString() }
          : item,
      );
    });
  };

  const addBookingReview = (bookingId: string, rating: number, comment: string) => {
    let bookingWorkerId: string | null = null;

    setBookings((current) =>
      current.map((booking) => {
        if (booking.id !== bookingId) return booking;
        bookingWorkerId = booking.workerId;
        if (booking.customerReview) return booking;

        return {
          ...booking,
          customerReview: {
            id: `r${Date.now()}`,
            customerName: booking.customerName,
            rating,
            comment,
            date: new Date().toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }),
            avatar: booking.customerId
              ? customers.find((customer) => customer.id === booking.customerId)?.avatar || booking.workerAvatar
              : booking.workerAvatar,
          },
          lastUpdate: new Date().toISOString(),
        };
      }),
    );

    if (bookingWorkerId) {
      setWorkers((currentWorkers) =>
        currentWorkers.map((worker) => {
          if (worker.id !== bookingWorkerId) return worker;

          const totalRating = worker.rating * worker.reviewCount;
          const updatedCount = worker.reviewCount + 1;
          const updatedRating = Number(((totalRating + rating) / updatedCount).toFixed(1));

          return {
            ...worker,
            rating: updatedRating,
            reviewCount: updatedCount,
          };
        }),
      );
    }
  };

  const createPayment = (paymentData: Omit<PaymentRecord, 'id' | 'createdAt' | 'updatedAt'>): PaymentRecord => {
    const now = new Date().toISOString();
    const payment: PaymentRecord = {
      ...paymentData,
      id: `p${Date.now()}`,
      createdAt: now,
      updatedAt: now,
    };

    setPaymentRecords((current) => [payment, ...current]);

    // Update booking with payment record
    setBookings((current) =>
      current.map((booking) =>
        booking.id === paymentData.bookingId
          ? { ...booking, paymentRecord: payment }
          : booking,
      ),
    );

    return payment;
  };

  const updatePaymentStatus = (paymentId: string, status: PaymentStatus) => {
    setPaymentRecords((current) =>
      current.map((payment) =>
        payment.id === paymentId
          ? { ...payment, paymentStatus: status, updatedAt: new Date().toISOString() }
          : payment,
      ),
    );
  };

  const getPaymentsByBooking = (bookingId: string): PaymentRecord[] => {
    return paymentRecords.filter((payment) => payment.bookingId === bookingId);
  };

  const getCustomerById = (id: string): Customer | undefined => {
    return customers.find((customer) => customer.id === id);
  };

  const acceptServiceRequest = (bookingId: string, workerId: string): boolean => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking || booking.status !== 'pending') {
      return false;
    }

    // Race condition prevention: check if already accepted
    if (booking.acceptedBy && booking.acceptedBy !== workerId) {
      return false;
    }

    const worker = findWorkerById(workerId);
    if (!worker) {
      return false;
    }

    // Update the booking to confirmed and set acceptedBy/acceptedAt
    setBookings((current) =>
      current.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'confirmed',
              workerId: worker.id,
              workerName: worker.name,
              workerAvatar: worker.avatar,
              acceptedBy: worker.id,
              acceptedAt: new Date().toISOString(),
              lastUpdate: new Date().toISOString(),
            }
          : b,
      ),
    );

    return true;
  };

  const getPendingRequestsForWorker = (workerId: string): Booking[] => {
    const worker = findWorkerById(workerId);
    if (!worker) return [];

    return bookings.filter(
      (booking) =>
        booking.status === 'pending' &&
        booking.category === worker.category &&
        !booking.acceptedBy,
    );
  };

  const value = {
    user,
    pendingLogin,
    pendingRegistration,
    authError,
    categories,
    workers,
    customers,
    bookings,
    paymentRecords,
    loginStart,
    verifyOtp,
    registerCustomer,
    loginCustomer,
    registerWorkerStart,
    verifyRegistrationOtp,
    logout,
    addBooking,
    updateBookingStatus,
    addBookingReview,
    findWorkerById,
    createPayment,
    updatePaymentStatus,
    getPaymentsByBooking,
    getCustomerById,
    acceptServiceRequest,
    getPendingRequestsForWorker,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within AppProvider');
  }
  return context;
};

export { AppProvider };
