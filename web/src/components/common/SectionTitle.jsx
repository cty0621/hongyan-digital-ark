import RedRibbon from './RedRibbon.jsx'

export default function SectionTitle({ title, subtitle }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      <RedRibbon width={140} />
      {subtitle && <p className="subtitle">{subtitle}</p>}
    </div>
  )
}
