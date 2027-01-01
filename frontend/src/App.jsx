import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { Footer } from './components/Footer.jsx';
import { Header } from './components/Header.jsx';
import { Loader } from './components/Loader.jsx';
import { GuestOnly, RequireAuth } from './components/RouteGuards.jsx';
import { Cart } from './pages/Cart.jsx';
import { Home } from './pages/Home.jsx';
import { NotFound } from './pages/NotFound.jsx';
import { ProductDetails } from './pages/ProductDetails.jsx';
import { ChangePassword } from './pages/account/ChangePassword.jsx';
import { ForgotPassword } from './pages/account/ForgotPassword.jsx';
import { Login } from './pages/account/Login.jsx';
import { Profile } from './pages/account/Profile.jsx';
import { Register } from './pages/account/Register.jsx';
import { ResetPassword } from './pages/account/ResetPassword.jsx';
import { UpdateProfile } from './pages/account/UpdateProfile.jsx';
import { VerifyEmail } from './pages/account/VerifyEmail.jsx';
import { ConfirmOrder } from './pages/checkout/ConfirmOrder.jsx';
import { OrderSuccess } from './pages/checkout/OrderSuccess.jsx';
import { Payment } from './pages/checkout/Payment.jsx';
import { MyOrders } from './pages/orders/MyOrders.jsx';
import { OrderDetails } from './pages/orders/OrderDetails.jsx';

// Customers never download the admin panel.
const AdminRoutes = lazy(() => import('./pages/admin/AdminRoutes.jsx'));

// Brings the list of all countries with it.
const Shipping = lazy(() => import('./pages/checkout/Shipping.jsx'));

const useScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
};

export const App = () => {
  useScrollToTop();

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="container-xl flex-grow-1 py-4">
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search/:keyword" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/verify/email/:token" element={<VerifyEmail />} />

            <Route element={<GuestOnly />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
            </Route>
            <Route path="/password/forgot" element={<ForgotPassword />} />
            <Route path="/password/reset/:token" element={<ResetPassword />} />

            <Route element={<RequireAuth />}>
              <Route path="/shipping" element={<Shipping />} />
              <Route path="/confirm" element={<ConfirmOrder />} />
              <Route path="/payment/:orderId" element={<Payment />} />
              <Route path="/success" element={<OrderSuccess />} />
              <Route path="/orders/me" element={<MyOrders />} />
              <Route path="/order/:id" element={<OrderDetails />} />
              <Route path="/me" element={<Profile />} />
              <Route path="/me/update" element={<UpdateProfile />} />
              <Route path="/password/update" element={<ChangePassword />} />
            </Route>

            <Route element={<RequireAuth role="admin" />}>
              <Route path="/admin/*" element={<AdminRoutes />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};
