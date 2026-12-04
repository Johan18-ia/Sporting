import React, { useState } from 'react'
import '../../styles/sporting-theme.css'
import '../../styles/PublicHome.css'
import img1 from '../../assets/img1.png'
import img2 from '../../assets/img2.png'
import ProductCatalog from './ProductCatalog'

const AboutImage = ({ src, alt, className = 'about-image' }) => {
  const [failed, setFailed] = useState(false)
  if (failed) {
    return (
      <div className={`${className} about-image-placeholder`}>
        <span>Agrega tu imagen aquí</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}

const PILLARS = [
  {
    title: 'Formación técnica',
    description: 'Entrenamientos pensados por categoría y etapa de desarrollo.'
  },
  {
    title: 'Disciplina y valores',
    description: 'Respeto, compañerismo y compromiso dentro y fuera de la cancha.'
  },
  {
    title: 'Organización clara',
    description: 'Horarios, equipos y torneos gestionados en un solo lugar.'
  },
  {
    title: 'Comunidad Sporting',
    description: 'Una escuela orientada a formar atletas y personas.'
  }
]

const HIGHLIGHTS = [
  {
    title: 'Entrenamiento diario',
    description: 'Sesiones estructuradas para cada categoría.'
  },
  {
    title: 'Competencia interna',
    description: 'Torneos que mantienen la motivación al máximo.'
  },
  {
    title: 'Seguimiento del alumno',
    description: 'Fichas y control por año de nacimiento.'
  }
]

const CatalogoView = () => {
  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="public-home">
      {/* HERO */}
      <section className="ph-hero">
        <div className="ph-hero-inner">
          <div className="ph-hero-copy anim-fade-up">
            <span className="ph-eyebrow">Escuela de microfútbol</span>
            <h1>Forma tus campeones con Sporting</h1>
            <p>
              Plataforma y escuela orientadas a la formación deportiva:
              categorías, horarios, equipos y torneos en un solo lugar.
            </p>
            <div className="ph-hero-actions">
              <button type="button" className="ph-btn ph-btn-primary" onClick={() => scrollTo('catalogo')}>
                Ver catálogo
              </button>
              <button type="button" className="ph-btn ph-btn-ghost" onClick={() => scrollTo('sobre-nosotros')}>
                Conocer más
              </button>
            </div>
          </div>
          <div className="ph-hero-visual anim-fade-up delay-1">
            <AboutImage src={img1} alt="Entrenamiento Sporting Club" className="ph-hero-img" />
          </div>
        </div>
      </section>

      {/* PILLARS */}
      <section className="ph-pillars">
        <div className="ph-section-head">
          <span className="ph-eyebrow dark">Por qué Sporting</span>
          <h2>Formación, orden y competencia</h2>
        </div>
        <div className="ph-pillars-grid">
          {PILLARS.map((item) => (
            <article key={item.title} className="ph-pillar-card">
              <div className="ph-pillar-mark" aria-hidden="true" />
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* HIGHLIGHTS / GALLERY STYLE */}
      <section className="ph-highlights">
        <div className="ph-section-head">
          <span className="ph-eyebrow dark">En la cancha</span>
          <h2>Inspiración, método y juego limpio</h2>
        </div>
        <div className="ph-highlights-grid">
          {HIGHLIGHTS.map((item, index) => (
            <article key={item.title} className="ph-highlight-card">
              <div className={`ph-highlight-media ph-highlight-media--${index + 1}`}>
                {index === 0 ? (
                  <AboutImage src={img1} alt={item.title} className="ph-highlight-img" />
                ) : index === 1 ? (
                  <AboutImage src={img2} alt={item.title} className="ph-highlight-img" />
                ) : (
                  <div className="ph-highlight-fallback">Sporting</div>
                )}
              </div>
              <div className="ph-highlight-body">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CTA BAND */}
      <section className="ph-cta">
        <div className="ph-cta-inner">
          <div className="ph-cta-copy">
            <h2>De la formación a la competencia</h2>
            <p>
              Organiza categorías, asigna horarios y crea torneos sin perder el foco en tus atletas.
            </p>
            <button type="button" className="ph-btn ph-btn-light" onClick={() => scrollTo('catalogo')}>
              Explorar catálogo
            </button>
          </div>
          <div className="ph-cta-visual">
            <AboutImage src={img2} alt="Comunidad Sporting" className="ph-cta-img" />
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="sobre-nosotros" className="ph-about">
        <div className="ph-about-inner">
          <div className="ph-about-text">
            <span className="ph-eyebrow dark">Quiénes somos</span>
            <h2>La próxima generación del microfútbol empieza aquí</h2>
            <p>
              Sporting centraliza la administración de tu club: estudiantes por categoría,
              horarios de entrenamiento, equipos, torneos y un catálogo digital para
              padres y alumnos.
            </p>
            <p>
              Disciplina, compañerismo y juego limpio, dentro y fuera de la cancha.
            </p>
            <ul className="ph-about-list">
              <li>Registro de alumnos por año de nacimiento</li>
              <li>Planificación semanal de entrenamientos</li>
              <li>Equipos y torneos internos</li>
            </ul>
          </div>
          <div className="ph-about-visual">
            <AboutImage src={img2} alt="Estudiantes Sporting Club" className="ph-about-img" />
          </div>
        </div>
      </section>

      <ProductCatalog />
    </div>
  )
}

export default CatalogoView

