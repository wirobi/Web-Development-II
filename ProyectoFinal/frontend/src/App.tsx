import { BrowserRouter, Route, Routes } from 'react-router';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SavedProvider } from './context/SavedContext';
import { ToastProvider } from './context/ToastContext';
import { AdminLayout } from './layouts/AdminLayout';
import { Layout } from './layouts/Layout';
import AdminAdsPage from './pages/admin/AdminAdsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminNewsPage from './pages/admin/AdminNewsPage';
import NewsFormPage from './pages/admin/NewsFormPage';
import AccountPage from './pages/AccountPage';
import AdvertiserPage from './pages/AdvertiserPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import NewsDetailPage from './pages/NewsDetailPage';
import NotFoundPage from './pages/NotFoundPage';
import PlansPage from './pages/PlansPage';
import AdvertiserRegisterPage from './pages/AdvertiserRegisterPage';
import RegisterPage from './pages/RegisterPage';
import SavedPage from './pages/SavedPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <SavedProvider>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="noticias/:id" element={<NewsDetailPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="planes" element={<PlansPage />} />
              <Route path="registro" element={<RegisterPage />} />
              <Route path="registro/anunciante" element={<AdvertiserRegisterPage />} />

              <Route element={<ProtectedRoute roles={['cliente', 'publicitario', 'admin']} />}>
                <Route path="cuenta" element={<AccountPage />} />
              </Route>

              <Route element={<ProtectedRoute roles={['cliente']} />}>
                <Route path="guardadas" element={<SavedPage />} />
              </Route>

              <Route element={<ProtectedRoute roles={['publicitario']} />}>
                <Route path="anunciante" element={<AdvertiserPage />} />
              </Route>

              <Route element={<ProtectedRoute roles={['admin']} />}>
                <Route path="admin" element={<AdminLayout />}>
                  <Route path="noticias" element={<AdminNewsPage />} />
                  <Route path="noticias/nueva" element={<NewsFormPage />} />
                  <Route path="noticias/:id/editar" element={<NewsFormPage />} />
                  <Route path="categorias" element={<AdminCategoriesPage />} />
                  <Route path="pauta" element={<AdminAdsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </SavedProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
