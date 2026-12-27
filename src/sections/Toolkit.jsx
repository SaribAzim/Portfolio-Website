import { toolkit } from '../data/content'
import Stretch from '../components/Stretch'
import Tape from '../components/Tape'

const A = ['PyTorch', 'Kafka', 'Kubernetes', 'GPTQ', 'Whisper', 'LightGBM', 'FAISS']
const B = ['KEDA', 'XGBoost', 'Redis', 'QLoRA', 'FastAPI', 'Docker', 'SHAP', 'Grafana']

export default function Toolkit() {
  return (
    <section className="toolkit" id="toolkit">
      <div className="tapes">
        <Tape items={A} className="tape-a" />
        <Tape items={B} dir={-1} className="tape-b" />
      </div>
      <Stretch lines={['Toolkit']} />
      <dl className="tools">
        {toolkit.map((g) => (
          <div key={g.group}>
            <dt>{g.group}</dt>
            {g.items.map(([name]) => (
              <dd key={name}>{name}</dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  )
}
