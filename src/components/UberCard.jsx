import './UberCard.css'
import { buildUberLink } from '../services/uber.js'

export default function UberCard({ destStop }) {
  if (!destStop) return null

  return (
    <section className="uber-section" aria-labelledby="uber-title">
      <h2 id="uber-title" className="uber-title">¿Prefieres otra opción?</h2>
      <div className="uber-card">
        <div className="uber-head">
          <span className="uber-logo">Uber</span>
          <span className="uber-dest">Hasta {destStop.name}</span>
        </div>
        <p className="uber-text">
          Pide un viaje desde donde estás. El precio y el tiempo de llegada los ves en Uber antes de confirmar.
        </p>
        <a className="uber-btn" href={buildUberLink(destStop)} target="_blank" rel="noopener noreferrer">
          Abrir Uber
          <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
