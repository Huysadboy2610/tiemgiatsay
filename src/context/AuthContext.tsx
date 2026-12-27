import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  deleteCustomerAddress,
  getCustomerAddresses,
  saveCustomerAddress,
  type SavedAddress,
} from '../lib/addressStore';
import {
  changeAdminPassword,
  getCurrentSession,
  hasAdminAccount,
  loginAdmin,
  loginCustomer,
  logoutSession,
  registerCustomer,
  setupAdminAccount,
  type AuthResult,
  type UserSession,
} from '../lib/authStore';
import {
  createOrder,
  listOrders,
  updateOrderStatus,
  type LaundryOrder,
  type OrderStatus,
} from '../lib/orderStore';
import { pushOrderToSupabase } from '../lib/supabaseClient';

export type AuthModalMode = 'login' | 'register' | 'admin' | null;
export type ActivePanel = 'customer-orders' | 'admin-dashboard' | null;

interface AuthContextValue {
  user: UserSession | null;
  hasAdmin: boolean;
  orders: LaundryOrder[];
  addresses: SavedAddress[];
  authModalMode: AuthModalMode;
  activePanel: ActivePanel;
  openAuthModal: (mode: Exclude<AuthModalMode, null>) => void;
  closeAuthModal: () => void;
  openPanel: (panel: Exclude<ActivePanel, null>) => void;
  closePanel: () => void;
  register: (params: { name: string; phone: string; password: string }) => AuthResult;
  login: (params: { phone: string; password: string }) => AuthResult;
  setupAdmin: (params: {
    username: string;
    password: string;
    confirmPassword: string;
  }) => AuthResult;
  loginAsAdmin: (params: { username: string; password: string }) => AuthResult;
  updateAdminPassword: (params: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => AuthResult;
  logout: () => void;
  addOrder: (input: Omit<LaundryOrder, 'id' | 'status' | 'createdAt'>) => LaundryOrder;
  changeOrderStatus: (orderId: string, status: OrderStatus) => void;
  addAddress: (input: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (addressId: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(() => getCurrentSession());
  const [hasAdmin, setHasAdmin] = useState<boolean>(() => hasAdminAccount());
  const [orders, setOrders] = useState<LaundryOrder[]>(() => listOrders());
  const [addresses, setAddresses] = useState<SavedAddress[]>(() => {
    const current = getCurrentSession();
    return current?.role === 'customer' ? getCustomerAddresses(current.phone) : [];
  });
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>(() =>
    getCurrentSession()?.role === 'admin' ? 'admin-dashboard' : null,
  );

  const openAuthModal = (mode: Exclude<AuthModalMode, null>) => {
    setActivePanel(null);
    setAuthModalMode(mode);
  };

  const closeAuthModal = () => setAuthModalMode(null);

  const openPanel = (panel: Exclude<ActivePanel, null>) => {
    setAuthModalMode(null);
    setActivePanel(panel);
  };

  const closePanel = () => setActivePanel(null);

  const register = (params: { name: string; phone: string; password: string }) => {
    const res = registerCustomer(params);
    if (res.ok && res.user) {
      setUser(res.user);
      setAddresses(getCustomerAddresses(res.user.phone));
      setAuthModalMode(null);
    }
    return res;
  };

  const login = (params: { phone: string; password: string }) => {
    const res = loginCustomer(params);
    if (res.ok && res.user) {
      setUser(res.user);
      setAddresses(getCustomerAddresses(res.user.phone));
      setAuthModalMode(null);
    }
    return res;
  };

  const setupAdmin = (params: {
    username: string;
    password: string;
    confirmPassword: string;
  }) => {
    const res = setupAdminAccount(params);
    if (res.ok && res.user) {
      setHasAdmin(true);
      setUser(res.user);
      setAddresses([]);
      setAuthModalMode(null);
      setActivePanel('admin-dashboard');
    }
    return res;
  };

  const loginAsAdmin = (params: { username: string; password: string }) => {
    const res = loginAdmin(params);
    if (res.ok && res.user) {
      setUser(res.user);
      setAddresses([]);
      setAuthModalMode(null);
      setActivePanel('admin-dashboard');
    }
    return res;
  };

  const updateAdminPassword = (params: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => changeAdminPassword(params);

  const logout = () => {
    logoutSession();
    setUser(null);
    setAddresses([]);
    setActivePanel(null);
  };

  const addOrder = (input: Omit<LaundryOrder, 'id' | 'status' | 'createdAt'>) => {
    const created = createOrder(input);
    setOrders(listOrders());
    void pushOrderToSupabase(created);
    return created;
  };

  const changeOrderStatus = (orderId: string, status: OrderStatus) => {
    updateOrderStatus(orderId, status);
    setOrders(listOrders());
  };

  const addAddress = (input: Omit<SavedAddress, 'id'>) => {
    if (!user || user.role !== 'customer') return;
    saveCustomerAddress(user.phone, input);
    setAddresses(getCustomerAddresses(user.phone));
  };

  const removeAddress = (addressId: string) => {
    if (!user || user.role !== 'customer') return;
    deleteCustomerAddress(user.phone, addressId);
    setAddresses(getCustomerAddresses(user.phone));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        hasAdmin,
        orders,
        addresses,
        authModalMode,
        activePanel,
        openAuthModal,
        closeAuthModal,
        openPanel,
        closePanel,
        register,
        login,
        setupAdmin,
        loginAsAdmin,
        updateAdminPassword,
        logout,
        addOrder,
        changeOrderStatus,
        addAddress,
        removeAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
