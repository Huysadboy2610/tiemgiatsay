import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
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
import {
  deleteAddressInSupabase,
  fetchAddressesFromSupabase,
  fetchOrdersFromSupabase,
  insertAddressInSupabase,
  isProductionMissingSupabase,
  isSupabaseConfigured,
  submitOrderToBackend,
  supabase,
  updateOrderStatusInSupabase,
} from '../lib/supabaseClient';

export type AuthModalMode = 'login' | 'register' | 'admin' | null;
export type ActivePanel = 'customer-orders' | 'admin-dashboard' | null;

interface AuthContextValue {
  user: UserSession | null;
  hasAdmin: boolean;
  usesSupabaseAuth: boolean;
  orders: LaundryOrder[];
  addresses: SavedAddress[];
  authModalMode: AuthModalMode;
  activePanel: ActivePanel;
  openAuthModal: (mode: Exclude<AuthModalMode, null>) => void;
  closeAuthModal: () => void;
  openPanel: (panel: Exclude<ActivePanel, null>) => void;
  closePanel: () => void;
  register: (params: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }) => Promise<AuthResult>;
  login: (params: {
    phone?: string;
    email?: string;
    password: string;
  }) => Promise<AuthResult>;
  setupAdmin: (params: {
    username: string;
    password: string;
    confirmPassword: string;
  }) => Promise<AuthResult>;
  loginAsAdmin: (params: { username: string; password: string }) => Promise<AuthResult>;
  updateAdminPassword: (params: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  addOrder: (
    input: Omit<LaundryOrder, 'id' | 'status' | 'createdAt'>,
  ) => Promise<{ ok: boolean; order?: LaundryOrder; rateLimited?: boolean }>;
  changeOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  refreshOrders: () => Promise<void>;
  addAddress: (input: Omit<SavedAddress, 'id'>) => Promise<void>;
  removeAddress: (addressId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapSupabaseUser(sbUser: SupabaseUser): UserSession {
  const role = sbUser.app_metadata?.role === 'admin' ? 'admin' : 'customer';
  const name =
    (sbUser.user_metadata?.full_name as string | undefined) ||
    sbUser.email?.split('@')[0] ||
    'Khách hàng';
  const phone =
    (sbUser.user_metadata?.phone as string | undefined) || sbUser.email || '';
  return {
    id: sbUser.id,
    name,
    phone,
    role,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const usesSupabaseAuth = isSupabaseConfigured() && supabase !== null;
  const authDisabledInProd = isProductionMissingSupabase();

  const [user, setUser] = useState<UserSession | null>(() =>
    usesSupabaseAuth || authDisabledInProd ? null : getCurrentSession(),
  );
  const [hasAdmin, setHasAdmin] = useState<boolean>(() =>
    usesSupabaseAuth || authDisabledInProd ? true : hasAdminAccount(),
  );
  const [orders, setOrders] = useState<LaundryOrder[]>(() =>
    usesSupabaseAuth ? [] : listOrders(),
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() => {
    if (usesSupabaseAuth) return [];
    const current = getCurrentSession();
    return current?.role === 'customer' ? getCustomerAddresses(current.phone) : [];
  });
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>(() =>
    !usesSupabaseAuth && getCurrentSession()?.role === 'admin' ? 'admin-dashboard' : null,
  );

  const loadRemoteDataForUser = async (sessionUser: UserSession) => {
    const remoteOrders = await fetchOrdersFromSupabase();
    setOrders(remoteOrders);
    if (sessionUser.role === 'customer') {
      const remoteAddresses = await fetchAddressesFromSupabase();
      setAddresses(remoteAddresses);
    } else {
      setAddresses([]);
    }
  };

  useEffect(() => {
    if (!usesSupabaseAuth || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        const mapped = mapSupabaseUser(data.session.user);
        setUser(mapped);
        if (mapped.role === 'admin') setActivePanel('admin-dashboard');
        void loadRemoteDataForUser(mapped);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const mapped = mapSupabaseUser(session.user);
        setUser(mapped);
        void loadRemoteDataForUser(mapped);
      } else {
        setUser(null);
        setOrders([]);
        setAddresses([]);
        setActivePanel(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [usesSupabaseAuth]);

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

  const register = async (params: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }): Promise<AuthResult> => {
    if (authDisabledInProd) {
      return { ok: false, error: 'invalid_credentials' };
    }
    if (usesSupabaseAuth && supabase) {
      const email = params.email?.trim() ?? '';
      if (!params.name.trim() || !params.phone.trim() || !email || !params.password.trim()) {
        return { ok: false, error: 'missing_fields' };
      }
      if (params.password.trim().length < 6) {
        return { ok: false, error: 'weak_password' };
      }
      const { data, error } = await supabase.auth.signUp({
        email,
        password: params.password.trim(),
        options: {
          data: {
            full_name: params.name.trim(),
            phone: params.phone.trim(),
          },
        },
      });
      if (error || !data.user) {
        return { ok: false, error: 'phone_exists' };
      }
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      setAuthModalMode(null);
      return { ok: true, user: mapped };
    }

    const res = registerCustomer(params);
    if (res.ok && res.user) {
      setUser(res.user);
      setAddresses(getCustomerAddresses(res.user.phone));
      setAuthModalMode(null);
    }
    return res;
  };

  const login = async (params: {
    phone?: string;
    email?: string;
    password: string;
  }): Promise<AuthResult> => {
    if (authDisabledInProd) {
      return { ok: false, error: 'invalid_credentials' };
    }
    if (usesSupabaseAuth && supabase) {
      const email = (params.email ?? params.phone ?? '').trim();
      if (!email || !params.password.trim()) {
        return { ok: false, error: 'missing_fields' };
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: params.password.trim(),
      });
      if (error || !data.user) {
        return { ok: false, error: 'invalid_credentials' };
      }
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      setAuthModalMode(null);
      if (mapped.role === 'admin') {
        setActivePanel('admin-dashboard');
      }
      await loadRemoteDataForUser(mapped);
      return { ok: true, user: mapped };
    }

    const res = loginCustomer({ phone: params.phone ?? '', password: params.password });
    if (res.ok && res.user) {
      setUser(res.user);
      setAddresses(getCustomerAddresses(res.user.phone));
      setAuthModalMode(null);
    }
    return res;
  };

  const setupAdmin = async (params: {
    username: string;
    password: string;
    confirmPassword: string;
  }): Promise<AuthResult> => {
    if (usesSupabaseAuth) {
      return { ok: false, error: 'admin_exists' };
    }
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

  const loginAsAdmin = async (params: {
    username: string;
    password: string;
  }): Promise<AuthResult> => {
    if (authDisabledInProd) {
      return { ok: false, error: 'invalid_credentials' };
    }
    if (usesSupabaseAuth && supabase) {
      const email = params.username.trim();
      if (!email || !params.password.trim()) {
        return { ok: false, error: 'missing_fields' };
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: params.password.trim(),
      });
      if (error || !data.user) {
        return { ok: false, error: 'invalid_credentials' };
      }
      if (data.user.app_metadata?.role !== 'admin') {
        await supabase.auth.signOut();
        return { ok: false, error: 'invalid_credentials' };
      }
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      setAuthModalMode(null);
      setActivePanel('admin-dashboard');
      await loadRemoteDataForUser(mapped);
      return { ok: true, user: mapped };
    }

    const res = loginAdmin(params);
    if (res.ok && res.user) {
      setUser(res.user);
      setAddresses([]);
      setAuthModalMode(null);
      setActivePanel('admin-dashboard');
    }
    return res;
  };

  const updateAdminPassword = async (params: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<AuthResult> => {
    if (usesSupabaseAuth && supabase) {
      if (params.newPassword.trim().length < 6) {
        return { ok: false, error: 'weak_password' };
      }
      if (params.newPassword.trim() !== params.confirmPassword.trim()) {
        return { ok: false, error: 'password_mismatch' };
      }
      const { error } = await supabase.auth.updateUser({
        password: params.newPassword.trim(),
      });
      return error ? { ok: false, error: 'invalid_credentials' } : { ok: true };
    }
    return changeAdminPassword(params);
  };

  const logout = async () => {
    if (usesSupabaseAuth && supabase) {
      await supabase.auth.signOut();
    } else {
      logoutSession();
    }
    setUser(null);
    setAddresses([]);
    setActivePanel(null);
  };

  const refreshOrders = async () => {
    if (usesSupabaseAuth) {
      setOrders(await fetchOrdersFromSupabase());
    } else {
      setOrders(listOrders());
    }
  };

  const addOrder = async (input: Omit<LaundryOrder, 'id' | 'status' | 'createdAt'>) => {
    if (usesSupabaseAuth) {
      const candidate: LaundryOrder = {
        ...input,
        id: `TN-${String(Date.now()).slice(-6)}`,
        status: 'received',
        createdAt: new Date().toISOString(),
      };
      const res = await submitOrderToBackend(
        candidate,
        user?.role === 'customer' ? user.id : undefined,
      );
      if (!res.ok) {
        return { ok: false, rateLimited: res.status === 429 };
      }
      const saved = res.order ?? candidate;
      setOrders((prev) => [saved, ...prev]);
      return { ok: true, order: saved };
    }

    const created = createOrder(input);
    setOrders(listOrders());
    return { ok: true, order: created };
  };

  const changeOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (usesSupabaseAuth) {
      const ok = await updateOrderStatusInSupabase(orderId, status);
      if (ok) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status } : o)),
        );
      }
      return;
    }

    updateOrderStatus(orderId, status);
    setOrders(listOrders());
  };

  const addAddress = async (input: Omit<SavedAddress, 'id'>) => {
    if (!user || user.role !== 'customer') return;
    if (usesSupabaseAuth) {
      const inserted = await insertAddressInSupabase(user.id, input);
      if (inserted) setAddresses((prev) => [inserted, ...prev]);
      return;
    }
    saveCustomerAddress(user.phone, input);
    setAddresses(getCustomerAddresses(user.phone));
  };

  const removeAddress = async (addressId: string) => {
    if (!user || user.role !== 'customer') return;
    if (usesSupabaseAuth) {
      const ok = await deleteAddressInSupabase(addressId);
      if (ok) setAddresses((prev) => prev.filter((a) => a.id !== addressId));
      return;
    }
    deleteCustomerAddress(user.phone, addressId);
    setAddresses(getCustomerAddresses(user.phone));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        hasAdmin,
        usesSupabaseAuth,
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
        refreshOrders,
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
