import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

export default function Footer() {
  const { t } = useStore();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h3 className="serif" style={{ fontSize: '1.8rem', color: '#fff', marginBottom: 10 }}>
              BON PRIX
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#dcd3c4', maxWidth: 320 }}>
              {t.footerAbout}
            </p>
          </div>

          <div>
            <h4>{t.footerNavTitle}</h4>
            <ul>
              <li><Link to="/">{t.navShop}</Link></li>
              <li><Link to="/track">{t.navTrack}</Link></li>
              <li><Link to="/account">{t.navAccount}</Link></li>
              <li><Link to="/admin">{t.navAdmin}</Link></li>
            </ul>
          </div>

          <div>
            <h4>{t.footerPaymentTitle}</h4>
            <ul>
              <li>{t.footerCod}</li>
            </ul>
          </div>

          <div>
            <h4>{t.footerSupportTitle}</h4>
            <ul>
              <li>café chergui, bordj el bahri-alger</li>
              <li>0799009981</li>
              <li>bonprix1188@gmail.com</li>
              <li>{t.footerHours}</li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: 18,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: '#b7ae9e',
          }}
        >
          <span>© 2026 BON PRIX Algérie — E-Commerce</span>
          <span>58 Wilayas • DZD (د.ج)</span>
        </div>
      </div>
    </footer>
  );
}
