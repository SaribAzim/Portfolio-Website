import { useState } from 'react'

/*
  The BioFusion pipeline, stage by stage. Inputs can be ablated: their segment drops out of
  the fused vector. Results are only shown for the full model, the one that was reported.
*/
const BRANCHES = [
  { id: 'mammo', label: 'Mammogram', stages: ['dicom', 'cnn'] },
  { id: 'us', label: 'Ultrasound', stages: ['usf'] },
  { id: 'clin', label: 'Clinical records', stages: ['tab'] },
]

const INFO = {
  mammo: ['Mammogram', 'X ray images stored as DICOM, the standard medical imaging format.'],
  us: ['Ultrasound', 'A second view of the same tissue. It carries different information from the X ray, which is the reason to fuse them.'],
  clin: ['Clinical records', 'Structured patient data, joined with the image features instead of being modelled on its own.'],
  dicom: ['DICOM preprocessing', 'Reads the raw medical scans and turns them into consistent inputs the network can use.'],
  cnn: ['MobileNetV2, fine tuned', 'A compact convolutional network built on depthwise separable convolutions, fine tuned on mammograms and used here to extract features.'],
  usf: ['Ultrasound features', 'Turns each ultrasound image into a set of numbers that can sit beside the mammogram features.'],
  tab: ['Tabular features', 'Clinical fields become numeric columns, ready to join the image features.'],
  fuse: ['Feature level fusion', 'Every branch meets in one vector before classification, so the model can learn patterns that span modalities.'],
  pca: ['PCA', 'Projects the fused vector onto the directions that hold the most variance. The classifier gets fewer, uncorrelated inputs.'],
  gb: ['Gradient boosting', 'Builds decision trees one after another, each correcting the errors left by the trees before it.'],
  out: ['Prediction', 'The full model reaches 93% accuracy, 91% recall and 91% precision. Recall matters most here, because a miss is a cancer left unflagged.'],
}

const SPLIT = [['mammo', 22], ['us', 16], ['clin', 10]] // schematic widths
const PCA_BARS = [100, 74, 56, 43, 33, 26, 20, 16, 13, 10]

const Tree = () => (
  <svg viewBox="0 0 30 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M15 4 7 13M15 4l8 9M7 13l-4 8M7 13l4 8M23 13l-4 8M23 13l4 8" />
  </svg>
)

export default function FusionDiagram() {
  const [on, setOn] = useState({ mammo: true, us: true, clin: true })
  const [sel, setSel] = useState('fuse')
  const active = BRANCHES.filter((b) => on[b.id])
  const full = active.length === 3

  const node = (id, props = {}) => ({
    type: 'button',
    onClick: () => setSel(id),
    'aria-pressed': sel === id,
    ...props,
    className: `bf-node ${props.className || ''} ${sel === id ? 'is-sel' : ''}`,
  })

  return (
    <div className="bf">
      <div className="bf-branches">
        {BRANCHES.map((b) => (
          <div className={`bf-row bf-${b.id} ${on[b.id] ? 'on' : 'off'}`} key={b.id}>
            <button
              type="button"
              role="switch"
              aria-checked={on[b.id]}
              className={`bf-node bf-input ${sel === b.id ? 'is-sel' : ''}`}
              data-cursor={on[b.id] ? 'ablate' : 'restore'}
              onClick={() => {
                setOn((o) => ({ ...o, [b.id]: !o[b.id] }))
                setSel(b.id)
              }}
            >
              {b.label}
              <span className="bf-switch" />
            </button>
            {b.stages.map((s) => (
              <button key={s} {...node(s, { className: b.stages.length === 1 ? 'bf-wide' : '' })}>
                {INFO[s][0].split(',')[0]}
              </button>
            ))}
            <span className="bf-cells" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ '--i': (i * 5) % 8 }} />
              ))}
            </span>
          </div>
        ))}
      </div>

      <button type="button" className={`bf-fuse ${sel === 'fuse' ? 'is-sel' : ''}`} aria-pressed={sel === 'fuse'} onClick={() => setSel('fuse')}>
        <span>
          <span>Fused feature vector</span>
          <span>{active.length} of 3 inputs</span>
        </span>
        <span className="bf-vec" aria-hidden="true">
          {SPLIT.flatMap(([id, n]) =>
            Array.from({ length: n }, (_, i) => <i key={id + i} className={`bf-${id} ${on[id] ? '' : 'off'}`} style={{ '--i': (i * 7) % 11 }} />),
          )}
        </span>
      </button>

      <div className="bf-head">
        <button {...node('pca')}>
          PCA
          <span className="bf-pca" aria-hidden="true">
            {PCA_BARS.map((h) => (
              <i key={h} style={{ height: h + '%' }} />
            ))}
          </span>
        </button>
        <button {...node('gb')}>
          Gradient boosting
          <span className="bf-trees" aria-hidden="true">
            <Tree />
            <Tree />
            <Tree />
          </span>
        </button>
        <button {...node('out')}>
          Prediction
          {full ? (
            <span className="bf-metrics">
              <span>93%<small>accuracy</small></span>
              <span>91%<small>recall</small></span>
              <span>91%<small>precision</small></span>
            </span>
          ) : (
            <span>{active.length ? 'Ablated run' : 'No input'}</span>
          )}
        </button>
      </div>

      <p className="bf-info" aria-live="polite">
        <strong>{INFO[sel][0]}.</strong> {INFO[sel][1]}
      </p>
    </div>
  )
}
