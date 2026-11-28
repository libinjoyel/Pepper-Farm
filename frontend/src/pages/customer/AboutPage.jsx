import { Link } from 'react-router-dom';
import { Leaf, Sun, Award, Mountain } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext.jsx';

export default function AboutPage() {
  const { settings } = useSettings();

  return (
    <div style={{ padding: '3.5rem 0 6rem' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <span className="badge badge-success" style={{ marginBottom: '0.75rem' }}>
            Origin Story
          </span>
          <h1 style={{ color: 'var(--green-900)', fontSize: '2.5rem', marginBottom: '1rem' }}>
            Rooted in Wayanad’s Cloud Forests
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '680px', margin: '0 auto' }}>
            {settings.about_mission || 'How our three-generation family farm produces some of the most aromatic and sought-after peppercorns in the world.'}
          </p>
        </div>

        {/* Plantation Photo */}
        <div style={{
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          marginBottom: '3.5rem',
          boxShadow: 'var(--shadow-md)'
        }}>
          <img
            src="https://images.unsplash.com/photo-1509358271058-acd22cc93898?auto=format&fit=crop&w=1200&q=80"
            alt="Pepper Farm estate plantation in Wayanad"
            style={{ width: '100%', height: '420px', objectFit: 'cover', display: 'block' }}
          />
        </div>

        {/* Article Body */}
        <div className="flex flex-col gap-6" style={{ fontSize: '1.05rem', lineHeight: 1.8, color: 'var(--earth-800)' }}>
          <h2 style={{ color: 'var(--green-900)' }}>The Land of Black Gold</h2>
          <p>
            Black pepper (<em>Piper nigrum</em>) originated in the lush evergreen rainforests of the Western Ghats. For over seventy years, our family has cultivated native pepper vines along the steep slopes of Wayanad, Kerala, at an altitude exceeding 2,800 feet above sea level.
          </p>
          <p>
            Here, rich volcanic loamy soil, monsoonal torrents, and steady morning mists produce berry clusters that are exceptionally dense and rich in piperine—the compound responsible for pepper’s legendary pungency and warmth.
          </p>

          <div className="grid grid-cols-1 grid-cols-3 gap-6" style={{ margin: '2rem 0' }}>
            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
              <Sun size={28} color="var(--green-700)" style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>Bamboo Sun-Dried</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                We refuse machine-drying kilns. Slow solar drying on woven mats concentrates volatile terpenes naturally.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
              <Mountain size={28} color="var(--green-700)" style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>Biodiverse Vines</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Our vines scale live silver oak and jackfruit trees, preserving the forest canopy and local bird life.
              </p>
            </div>

            <div className="card" style={{ padding: '1.5rem', backgroundColor: '#fff' }}>
              <Award size={28} color="var(--green-700)" style={{ marginBottom: '0.5rem' }} />
              <h4 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>Garbled Precision</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Hand-winnowed and sieved to remove pinheads and light berries, leaving only bold heavy peppercorns.
              </p>
            </div>
          </div>

          <h2 style={{ color: 'var(--green-900)' }}>Why Buy Directly From Us?</h2>
          <p>
            Most supermarket pepper has traveled through brokers, auction houses, export intermediaries, and central repackaging hubs. By the time it reaches your grinder, the peppercorns have lost their fragrant volatile oils.
          </p>
          <p>
            When you order from Pepper Farm, your parcel is packed right where the vines grow. You smell the difference the exact moment you open the pouch.
          </p>

          <div style={{ textAlign: 'center', marginTop: '2.5rem' }}>
            <Link to="/products" className="btn btn-primary btn-lg">
              Taste Our Fresh Pepper Harvest
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

