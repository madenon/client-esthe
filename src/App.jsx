
import Layout from './components/Layout';
import { Route, Routes } from 'react-router-dom';
import HomePage from './components/HomePage';
import WhatsAppFloat from './components/WhatsAppFloat';
import About from './components/About';
import Contact from './components/Contact';
import Recrutement from './components/Recrutement';
import CvCandidat from './components/CvCandidat';
import Blog from './components/Blog';
import EspaceVente from './components/EspaceVente';
import RegisterForm from './hooks/RegisterForm';
import LoginForm from './hooks/LoginForm';
import Settings from './components/Settings';
import MesAnnonces from './components/MesAnnonces';
import MarketePlaceForm from './components/MarketePlaceForm';
import MarketplaceDetailPage from './components/MarketplaceDetailPage';
import BlogForm from './components/BlogForm';
import GetByAdmin from './components/GetByAdmin';
import Profile from './components/Profile';
import ScrollToTop from './components/ScrollToTop';
import Annonces from './components/Annonces';
import DetailPage from './components/DetailPage';

const App = () => {
  return (
    <Layout>
      <ScrollToTop />
      <WhatsAppFloat />

      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path="/offre/:id" element={<DetailPage />} />
        <Route path='/a-propos' element={<About />} />
        <Route path='/register' element={<RegisterForm />} />
        <Route path='/login' element={<LoginForm />} />
        <Route path='/espace-candidat' element={<CvCandidat />} />
        <Route path='/settings' element={<Settings />} />
        <Route path='/mes-annonces' element={<MesAnnonces />} />
        <Route path='/annonces' element={<Annonces />} />
        <Route path='/marketplace' element={<MarketePlaceForm />} />
        <Route path='/espace-recruteur' element={<Recrutement />} />
        <Route path='/espace-de-vente' element={<EspaceVente />} />
        <Route path='/blog-forms' element={<BlogForm />} />
        <Route path='/gestions-blog' element={<GetByAdmin />} />
        <Route path='/profile' element={<Profile />} />
        <Route
          path="/marketplace/:id"
          element={<MarketplaceDetailPage />}
        />
        <Route path='/blog' element={<Blog />} />
        <Route path='/contact' element={<Contact />} />
      </Routes>
    </Layout>
  );
};

export default App;
