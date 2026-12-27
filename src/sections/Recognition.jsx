import { recognition } from '../data/content'
import Stretch from '../components/Stretch'

export default function Recognition() {
  return (
    <section className="recognition" id="recognition">
      <Stretch lines={['On record']} />
      <ul className="recog">
        {recognition.map((it) => (
          <li key={it.v}>
            <h3>{it.v}</h3>
            <p className="recog-k">{it.k}</p>
            <p>{it.d}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
