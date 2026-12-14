import * as React from 'react';
import { motion } from 'framer-motion';

const HEADING_FONT = "'Poppins', system-ui, sans-serif";
const BODY_FONT = "'Poppins', system-ui, sans-serif";
const EASE_V5 = [0.22, 1, 0.36, 1] as const;

interface BoardMember {
  name: string;
  role: string;
  image: string | null;
  isChair?: boolean;
}

interface ExcoReport {
  name: string;
  role: string;
  image: string | null;
}

interface ExcoMember {
  name: string;
  role: string;
  image: string | null;
  reports: ExcoReport[];
}

interface ImgWithFallbackProps {
  src: string | null;
  alt: string;
  initials: string;
  className?: string;
  style?: React.CSSProperties;
}

const localLeaderImage = (filename: string) => `/leadership%20team/${encodeURIComponent(filename)}`;

const BOARD_MEMBERS: BoardMember[] = [{
  name: 'Mr. VV Windvoel',
  role: 'Chairperson',
  image: localLeaderImage('Mr-VV-Windvoel.jpg'),
  isChair: true
}, {
  name: 'Dr. D. Dube',
  role: 'Board Member',
  image: null
}, {
  name: 'Mr. SM Nkosi',
  role: 'Board Member',
  image: null
}, {
  name: 'Mr. J. Ngwenya',
  role: 'Board Member',
  image: null
}, {
  name: 'Mr. JN Khoza',
  role: 'Board Member',
  image: null
}, {
  name: 'Mr. CNM Padayachee',
  role: 'Board Member',
  image: null
}, {
  name: 'Mr. T. Mathebula',
  role: 'Board Member',
  image: null
}, {
  name: 'Ms. YD Mbane',
  role: 'Board Member',
  image: null
}];

const EXCO_MEMBERS: ExcoMember[] = [{
  name: 'Dr Nontobeko Mahlalela',
  role: 'Chief Executive Officer',
  image: localLeaderImage('CEO-Dr-N-Mahlalela.jpg'),
  reports: [{
    name: 'Ms Norma Fakude',
    role: 'Manager: Office of the CEO',
    image: null
  }]
}, {
  name: 'Mr Bongani Khoza',
  role: 'Chief Financial Officer',
  image: localLeaderImage('Mr-Mzwakhe-Lubisi.jpg'),
  reports: [{
    name: 'Ms Tiyani Khoza CA(SA)',
    role: 'Financial Manager',
    image: localLeaderImage('Ms-Tiyani-Khoza.jpg')
  }]
}, {
  name: 'Mr Bernard Shabangu',
  role: 'General Manager: Corporate Services',
  image: localLeaderImage('Mr-Bernard-Shabangu.jpg'),
  reports: [{
    name: 'Ms Siphumeze Mazomba',
    role: 'Manager: Infrastructure',
    image: localLeaderImage('Ms-Siphumeze-Mazomba.jpg')
  }, {
    name: 'Ms Bridgette Mahlalela',
    role: 'Manager: Supply Chain Management',
    image: null
  }, {
    name: 'Mr Mpho Mudua',
    role: 'Manager: Risk Officer',
    image: null
  }, {
    name: 'Ms Dumisile Le Roux',
    role: 'Manager: Public Relations and Communications',
    image: localLeaderImage('Ms-Dumisile-Le-Roux.jpg')
  }, {
    name: 'Mr Sibusiso Mathonsi',
    role: 'Information Communications Specialist',
    image: localLeaderImage('Mr-Sibusiso- Mathonsi.jpeg')
  }]
}, {
  name: 'Mr Mzwakhe Lubisi',
  role: 'General Manager: Investment Promotion and Business Development',
  image: null,
  reports: [{
    name: 'Mr Mpendulo Mbatha',
    role: 'Manager: Investment Promotion and Business Development',
    image: localLeaderImage('Mr-Bongani-Khoza.jpg')
  }, {
    name: 'Ms Judith Mabuso',
    role: 'Agro-Processing Specialist',
    image: localLeaderImage('Ms Judith Mabuso.jpeg')
  }]
}, {
  name: 'Ms Thulisile Motha',
  role: 'Company Secretary',
  image: null,
  reports: []
}];

const getInitials = (name: string) => {
  const tokens = name.trim().split(/\s+/);
  return `${tokens[0]?.[0] ?? ''}${tokens[tokens.length - 1]?.[0] ?? ''}`.toUpperCase();
};

const ImgWithFallback = ({
  src,
  alt,
  className = '',
  style
}: ImgWithFallbackProps) => {
  const [err, setErr] = React.useState(false);
  if (!src || err) {
    return (
      <div
        aria-label={alt}
        role="img"
        className={className}
        style={{
          background: 'linear-gradient(145deg, #E8F7EF 0%, #D2EFE0 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#023A23',
          ...style
        }}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          style={{ width: '54%', height: '54%', opacity: 0.72 }}
        >
          <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5zm0 2c-3.866 0-7 2.239-7 5v1.5c0 .828.672 1.5 1.5 1.5h11c.828 0 1.5-.672 1.5-1.5V19c0-2.761-3.134-5-7-5z" />
        </svg>
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} style={style} onError={() => setErr(true)} />;
};

const LEADERSHIP_STYLES = `
.leadership-container { box-sizing: border-box; width: 100%; max-width: 1372px; min-width: 0; padding-left: 16px !important; padding-right: 16px !important; }
.section-eyebrow { margin: 0; color: #E77227; font-family: 'Poppins', system-ui, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: .16em; line-height: 1.4; text-transform: uppercase; }
.leadership-title { margin: 14px 0 0; color: #023A23; font-family: 'Poppins', system-ui, sans-serif; font-size: clamp(32px, 5vw, 56px); font-weight: 800; letter-spacing: -0.02em; line-height: 1.05; word-break: break-word; }
.leadership-intro { max-width: 100%; margin: 20px 0 0; color: #4B5563; font-family: 'Poppins', system-ui, sans-serif; font-size: 15px; font-weight: 400; line-height: 1.75; }
.gold-divider { width: 48px; height: 2px; margin-top: 24px; background: #F2AE37; }
.subsection-title { margin: 6px 0 0; color: #023A23; font-family: 'Poppins', system-ui, sans-serif; font-size: clamp(20px, 2.6vw, 28px); font-weight: 700; line-height: 1.15; word-break: break-word; }
.chair-grid { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 24px; margin-top: 24px; }
.leadership-card { min-width: 0; background: #FFFFFF; border: 1px solid rgba(2,58,35,.12); box-shadow: 0 4px 20px rgba(0,0,0,.04); overflow: hidden; transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease; }
.leadership-card:hover { border-color: #28B674; box-shadow: 0 8px 32px rgba(2,58,35,.08); transform: translateY(-2px); }
.chair-feature-card {
  display: grid;
  grid-template-columns: minmax(260px, 0.85fr) minmax(0, 1.15fr);
  grid-template-rows: auto;
  gap: 0;
  min-width: 0;
  margin-top: 26px;
  max-height: 500px;
  overflow: hidden;
  border: 1px solid rgba(2, 58, 35, 0.12);
  border-radius: 20px;
  background: #FFFFFF;
  box-shadow: 0 12px 40px rgba(2, 58, 35, 0.06);
  transition: border-color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease;
}
.chair-feature-card:hover {
  border-color: #28B674;
  box-shadow: 0 18px 50px rgba(2, 58, 35, 0.1);
  transform: translateY(-2px);
}
.chair-figure {
  margin: 0;
  height: 100%;
  max-height: 500px;
  min-width: 0;
  overflow: hidden;
  background: rgba(2, 58, 35, 0.06);
}
.chair-card, .exco-card { border-radius: 14px; }
.chair-card { max-width: 100%; }
.chair-image {
  display: block;
  width: 100%;
  height: 100%;
  max-height: 500px;
  min-height: unset;
  object-fit: cover;
  object-position: center 18%;
  font-size: 56px;
}
.exco-card { display: flex; flex-direction: column; }
.exco-image { display: block; width: 100%; aspect-ratio: 1 / 1; object-fit: cover; object-position: center 15%; font-size: 48px; flex-shrink: 0; }
.chair-content {
  display: flex;
  min-width: 0;
  min-height: 100%;
  flex-direction: column;
  justify-content: center;
  padding: clamp(16px, 4vw, 32px);
}
.exco-content { min-width: 0; min-height: 116px; display: flex; flex-direction: column; justify-content: flex-start; padding: 14px 14px 18px; }
.card-name { margin: 0; color: #023A23; font-family: 'Poppins', system-ui, sans-serif; font-size: clamp(15px, 1.6vw, 18px); font-weight: 700; line-height: 1.25; word-break: break-word; }
.card-role { margin: 4px 0 0; color: #28B674; font-family: 'Poppins', system-ui, sans-serif; font-size: clamp(11px, 1.1vw, 12px); font-weight: 600; line-height: 1.5; word-break: break-word; }
.chair-pill {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  border: 1px solid rgba(242, 174, 55, 0.55);
  background: rgba(242, 174, 55, 0.12);
  border-radius: 999px;
  padding: 6px 13px;
  color: #023A23;
  font-family: 'Poppins', system-ui, sans-serif;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.16em;
  line-height: 1.3;
  text-transform: uppercase;
}
.chair-name {
  margin: 14px 0 0;
  color: #023A23;
  font-family: 'Poppins', system-ui, sans-serif;
  font-size: clamp(22px, 3.4vw, 34px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.05;
  word-break: break-word;
}
.chair-role {
  margin: 8px 0 0;
  color: #28B674;
  font-family: 'Poppins', system-ui, sans-serif;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
  word-break: break-word;
}
.chair-copy {
  max-width: 100%;
  margin: 14px 0 0;
  color: #4B5563;
  font-family: 'Poppins', system-ui, sans-serif;
  font-size: clamp(13px, 1.3vw, 14px);
  font-weight: 400;
  line-height: 1.75;
  word-break: break-word;
}
.board-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 24px; }
.board-card { min-width: 0; padding: 20px 16px; border: 1px solid rgba(40,182,116,.28); border-top: 3px solid #28B674; border-radius: 16px; background: #FFFFFF; box-shadow: 0 8px 28px rgba(2,58,35,.07); text-align: center; transition: border-color .25s ease, box-shadow .25s ease, transform .25s ease; }
.board-card:hover { border-color: #28B674; box-shadow: 0 16px 36px rgba(2,58,35,.12); transform: translateY(-4px); }
.board-image { display: flex; width: 84px; height: 84px; margin: 0 auto 14px; border: 3px solid rgba(40,182,116,.45); border-radius: 50%; align-items: center; justify-content: center; box-shadow: 0 4px 14px rgba(40,182,116,.18); object-fit: cover; }
.board-name { margin: 0; color: #023A23; font-family: 'Poppins', system-ui, sans-serif; font-size: 15px; font-weight: 700; line-height: 1.35; word-break: break-word; }
.board-role { margin: 5px 0 0; color: #28B674; font-family: 'Poppins', system-ui, sans-serif; font-size: 12px; font-weight: 600; line-height: 1.4; word-break: break-word; }
.section-rule { margin: clamp(32px, 5vw, 72px) 0; border: 0; border-top: 1px solid rgba(2,58,35,.12); }
.exco-grid { display: grid; grid-template-columns: repeat(1, minmax(0, 1fr)); gap: 12px; margin-top: 24px; }
.exco-column { min-width: 0; }
.reports-block { min-width: 0; margin-top: 12px; }
.reports-label { margin: 0 0 8px; color: #E77227; font-family: 'Poppins', system-ui, sans-serif; font-size: 10px; font-weight: 700; letter-spacing: .16em; line-height: 1.4; text-transform: uppercase; }
.report-row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; min-width: 0; margin-bottom: 6px; padding: 8px 10px; border: 1px solid rgba(2,58,35,.08); border-radius: 8px; background: rgba(2,58,35,.03); }
.report-image { display: flex; flex: 0 0 36px; width: 36px; height: 36px; border-radius: 50%; align-items: center; justify-content: center; border: 1.5px solid rgba(40,182,116,.35); object-fit: cover; }
.report-row > :not(.report-image) { min-width: 0; flex: 1 1 120px; }
.report-name, .report-role { margin: 0; font-family: 'Poppins', system-ui, sans-serif; word-break: break-word; }
.report-name { color: #023A23; font-size: 11px; font-weight: 600; line-height: 1.35; }
.report-role { margin-top: 1px; color: #6B7280; font-size: 10px; line-height: 1.35; }
@media (max-width: 640px) {
  .chair-feature-card {
    grid-template-columns: 1fr;
    max-height: none;
  }
  .chair-figure {
    height: auto;
    max-height: none;
  }
  .chair-image {
    aspect-ratio: 4 / 3;
    width: 100%;
    height: auto;
    max-height: 240px;
    min-height: 0;
    object-fit: cover;
  }
}
@media (min-width: 640px) { .leadership-container { padding-left: 24px !important; padding-right: 24px !important; } .leadership-intro { max-width: 520px; } .chair-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .board-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; } .board-card { padding: 26px 22px; } .board-image { width: 96px; height: 96px; } .board-name { font-size: 16px; } .exco-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .exco-content { padding: 20px 20px 24px; } .report-row { flex-wrap: nowrap; padding: 10px 12px; } .report-image { flex-basis: 40px; width: 40px; height: 40px; } .report-name { font-size: 12px; } .report-role { font-size: 11px; } }
@media (min-width: 768px) { .exco-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (min-width: 1024px) { .leadership-container { padding-left: 32px !important; padding-right: 32px !important; } .chair-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } .board-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } .exco-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; } }
`;

export const LeadershipTeam = () => {
  const chair = BOARD_MEMBERS.find(member => member.isChair);
  const boardMembers = BOARD_MEMBERS.filter(member => !member.isChair);

  return (
    <div id="leadership" style={{ background: '#FFFFFF', color: '#111111', fontFamily: BODY_FONT }}>
      <style>{LEADERSHIP_STYLES}</style>
      <section
        aria-labelledby="leadership-heading"
        style={{
          background: '#FFFFFF',
          padding: 'clamp(72px, 8vh, 120px) 0'
        }}
      >
        <div
          style={{
            maxWidth: 1372,
            margin: '0 auto',
            padding: '0 16px'
          }}
          className="leadership-container"
        >
          <header>
            <p className="section-eyebrow">Leadership</p>
            <h2 id="leadership-heading" className="leadership-title">
              Our Leadership Team
            </h2>
            <p className="leadership-intro">
              Experienced leaders committed to driving sustainable industrial growth and meaningful economic transformation across the Mpumalanga Nkomazi Special Economic Zone.
            </p>
            <div aria-hidden="true" className="gold-divider" />
          </header>

          <section id="board" aria-labelledby="board-heading" style={{ marginTop: 48 }}>
            <p className="section-eyebrow">Board of Directors</p>
            <h2 id="board-heading" className="subsection-title">
              MNSEZ Board of Directors
            </h2>
            {chair && (
              <motion.article
                className="chair-feature-card"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.7, ease: EASE_V5 }}
              >
                <figure className="chair-figure">
                  <ImgWithFallback
                    src={chair.image}
                    alt={`${chair.name} portrait`}
                    initials={getInitials(chair.name)}
                    className="chair-image"
                  />
                  <figcaption className="sr-only">{chair.name}</figcaption>
                </figure>
                <div className="chair-content">
                  <span className="chair-pill">Board Chairperson</span>
                  <h3 className="chair-name">{chair.name}</h3>
                  <p className="chair-role">{chair.role}</p>
                  <p className="chair-copy">
                    Provides strategic oversight for long-term industrial development, stakeholder confidence, and disciplined governance.
                  </p>
                </div>
              </motion.article>
            )}

            <div className="board-grid">
              {boardMembers.map((member, idx) => (
                <motion.article
                  key={member.name}
                  className="board-card"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ duration: 0.6, delay: idx * 0.07, ease: EASE_V5 }}
                >
                  <ImgWithFallback
                    src={member.image}
                    alt={`${member.name} portrait`}
                    initials={getInitials(member.name)}
                    className="board-image"
                  />
                  <h3 className="board-name">{member.name}</h3>
                  <p className="board-role">{member.role}</p>
                </motion.article>
              ))}
            </div>
          </section>

          <hr className="section-rule" />

          <section aria-labelledby="exco-heading">
            <p className="section-eyebrow">Executive Committee</p>
            <h2 id="exco-heading" className="subsection-title">
              EXCO
            </h2>
            <div className="exco-grid">
              {EXCO_MEMBERS.map((member, idx) => (
                <div className="exco-column" key={member.name}>
                  <motion.article
                    className="leadership-card exco-card"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.7, delay: idx * 0.1, ease: EASE_V5 }}
                  >
                    <ImgWithFallback
                      src={member.image}
                      alt={`${member.name} portrait`}
                      initials={getInitials(member.name)}
                      className="exco-image"
                    />
                    <div className="exco-content">
                      <h3 className="card-name">{member.name}</h3>
                      <p className="card-role">{member.role}</p>
                    </div>
                  </motion.article>

                  {member.reports.length > 0 && (
                    <div className="reports-block">
                      <p className="reports-label">Direct Reports</p>
                      {member.reports.map((report, reportIdx) => (
                        <motion.div
                          key={report.name}
                          className="report-row"
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: '-30px' }}
                          transition={{ duration: 0.5, delay: reportIdx * 0.05, ease: EASE_V5 }}
                        >
                          <ImgWithFallback
                            src={report.image}
                            alt={`${report.name} portrait`}
                            initials={getInitials(report.name)}
                            className="report-image"
                          />
                          <div>
                            <p className="report-name">{report.name}</p>
                            <p className="report-role">{report.role}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </div>
  );
};
