// All copy lives here so the site can be updated without touching components.

export const profile = {
  name: 'Syed Sarib Azim',
  first: 'Syed Sarib',
  last: 'Azim',
  role: 'AI Engineer / Researcher',
  tagline: 'Machine learning systems, from training to deployment.',
  location: 'Islamabad, Pakistan',
  email: 'saribazim6@gmail.com',
  resume: 'Syed-Sarib-Azim-Resume.pdf', // lives in public/
  linkedin: 'https://linkedin.com/in/sarib-azim-90aa56295',
  linkedinLabel: 'in/sarib-azim',
  github: 'https://github.com/SaribAzim',
  githubLabel: 'github.com/SaribAzim',
}

export const about = {
  lede: 'I build machine learning systems end to end: the model, the pipeline that feeds it, and the infrastructure that keeps it answering at three in the morning.',
  body: [
    'My work sits where research meets production. At INFERENCE Lab I design few shot models for diagnosing rare skin lesions; before that I shipped an open source library for vocal fatigue monitoring, built a streaming fraud scorer that autoscales on Kafka lag, and squeezed Llama 3.1 8B onto an 8 GB consumer GPU.',
    'I care about the unglamorous parts: calibration, test coverage, drift monitoring, and making sure a model can say “I don’t know” instead of guessing.',
  ],
}

// Scroll scenes in the opening reel. The 20,000 chips on screen form each one.
export const reel = [
  {
    big: '20k',
    title: 'events a second, give or take',
    note: 'Kafka streams the events, Redis serves the features, and KEDA scales Kubernetes from 1 to 10 pods as the queue grows. Each chip here is one event.',
  },
  {
    big: '8 GB',
    title: 'is enough for Llama 3.1 8B',
    note: 'GPTQ quantization and packed 4 bit weights squeeze an 8 billion parameter model onto one consumer GPU.',
  },
  {
    big: '93%',
    title: 'of voiceMonitor is tested',
    note: 'Each chip here is a slice of the codebase. The orange ones are the remaining 7%.',
  },
]

export const experience = [
  {
    role: 'Research Engineer',
    org: 'INFERENCE Lab',
    period: 'Nov 2026 to present',
    tag: 'current',
    summary: 'One year research engagement, offered after completing the lab’s Engineering Fellowship.',
    points: [
      'Developing attention modules for Prototypical Networks that weigh reference images and refine each new case in few shot diagnosis of rare skin lesions.',
      'Planning evaluation on real dermoscopy datasets, including cross domain tests and robustness to noisy references.',
    ],
    stack: ['PyTorch', 'Few shot learning', 'Attention', 'Dermoscopy'],
  },
  {
    role: 'Core Engineer',
    org: 'INFERENCE Lab · Engineering Fellowship',
    period: 'Jul to Aug 2026',
    tag: 'cohort 01',
    summary: 'Selected for Cohort 01 to build voiceMonitor, an open source Python library for vocal fatigue monitoring.',
    points: [
      'Designed a vocal load impulse response model with EMA smoothing and personal baseline calibration.',
      'Implemented jitter, shimmer, HNR and CPPS feature extraction with Parselmouth / Praat.',
      'Raised test coverage to 93%, set up CI with GitHub Actions and shipped v1.1.0 through design and code review.',
    ],
    stack: ['Python', 'Parselmouth', 'Signal processing', 'GitHub Actions'],
  },
  {
    role: 'AI & ML Developer Intern',
    org: 'DevelopersHub Corporation',
    period: 'Jul to Aug 2025',
    tag: 'industry',
    summary: 'Integrated deep learning models into production APIs for client facing applications.',
    points: [
      'Shipped NLP and computer vision models behind production REST APIs (FastAPI, Flask).',
      'Designed semantic search pipelines with SBERT embeddings and FAISS indexing, backed by automated evaluation suites.',
    ],
    stack: ['FastAPI', 'Flask', 'SBERT', 'FAISS'],
  },
]

export const projects = [
  {
    id: 'gridsense',
    fig: 'MeterFigure',
    no: '01',
    title: 'GridSense',
    kicker: 'Electricity theft detection and attribution for a power utility',
    blurb: 'A decision support system for one minute smart meter data. It ranks meters for inspection and proposes the likely tampering mechanism, and it abstains when it isn’t sure.',
    points: [
      'Change point detection, causal TCN household baselines and peer comparison feed LightGBM classifiers explained with TreeSHAP.',
      'Calibrated scores with conformal abstention, so inspectors see a confidence, not just a rank.',
      'Layered codebase: role based REST API, operator dashboard, reproducible experiments, 600+ tests.',
    ],
    stack: ['PyTorch', 'TCN', 'PELT', 'LightGBM', 'SHAP', 'Conformal', 'React'],
    isPrivate: true,
    caption: 'Simulated household. Hover the trace to see why the meter gets flagged.',
  },
  {
    id: 'fraud',
    fig: 'AutoscaleSim',
    no: '02',
    title: 'Autoscaled Fraud Inference',
    kicker: 'Streaming ML on Kafka & Kubernetes',
    blurb: 'Scores payment transactions as they arrive. Card features live in Redis, failures go to a dead letter topic, and alerts come out of a fraud API.',
    points: [
      'KEDA scales inference from 1 to 10 pods on consumer lag and message rate.',
      '~20,000 events/s at 0.21 s median p95 latency, on a laptop cluster.',
      'Fixed consumer rebalancing stalls and autoscaler oscillation; drift monitoring in Prometheus + Grafana.',
    ],
    stack: ['XGBoost', 'Kafka', 'Kubernetes', 'KEDA', 'Redis', 'PostgreSQL', 'Grafana'],
    link: 'https://github.com/SaribAzim/autoscaled-fraud-inference',
    caption: 'Browser simulation of the autoscaler. Drag the producer rate.',
  },
  {
    id: 'llama',
    fig: 'VramBar',
    no: '03',
    title: 'Llama 3.1 8B on 8\u00a0GB',
    kicker: 'LLM compression for consumer hardware',
    blurb: 'Compressed an 8 billion parameter model to run entirely on an 8 GB consumer GPU, then evaluated what the compression cost in quality.',
    points: [
      'GPTQ quantization with mixed precision and packed 4 bit weights.',
      'Model evaluation before and after, so the tradeoff is measured rather than assumed.',
    ],
    stack: ['GPTQ', 'Mixed precision', '4 bit', 'Transformers', 'Evaluation'],
    caption: 'Approximate memory by precision. Pick one.',
  },
  {
    id: 'voice',
    fig: 'VoiceWave',
    no: '04',
    title: 'voiceMonitor',
    kicker: 'Open source vocal fatigue monitoring',
    blurb: 'A Python library that turns voice recordings into a running estimate of vocal load, calibrated to each speaker’s own baseline.',
    points: [
      'Impulse response model of vocal load with EMA smoothing.',
      'Jitter, shimmer, HNR and CPPS extraction via Parselmouth / Praat.',
      '93% coverage, CI, v1.1.0, plus a published lab note on inference-lab.org.',
    ],
    stack: ['Python', 'Praat', 'DSP', 'pytest', 'CI'],
    caption: 'Simplified model of vocal load. Hold to speak, or use your mic.',
  },
  {
    id: 'biofusion',
    fig: 'FusionDiagram',
    no: '05',
    title: 'BioFusion AI',
    kicker: 'Multimodal breast cancer detection',
    blurb: 'Fuses mammogram features, ultrasound features and clinical records into one classifier, and measures what each modality actually contributes.',
    points: [
      'Fine tuned MobileNetV2 on mammograms with DICOM preprocessing.',
      'PCA + gradient boosting over fused features, with a cross modal ablation study.',
      '93% accuracy, 91% recall, 91% precision.',
    ],
    stack: ['MobileNetV2', 'DICOM', 'PCA', 'Gradient Boosting'],
    caption: 'Click any stage to see what it does. Switch an input off to ablate it. Strip lengths are schematic.',
  },
  {
    id: 'whisper',
    fig: 'WerBars',
    no: '06',
    title: 'WhistleBlower',
    kicker: 'Accent robust speech recognition',
    blurb: 'Fine tuned Whisper on accent diverse speech and served it as a transcription API with browser audio capture.',
    points: [
      'Word error rate from ~50% down to 21%; character error rate from ~42% to 21%.',
      'Trained on LibriSpeech and TED talk audio; served with FastAPI.',
    ],
    stack: ['Whisper', 'Fine tuning', 'FastAPI', 'Web Audio'],
    caption: 'Error rates before and after fine tuning.',
  },
]

export const toolkit = [
  { group: 'Languages', items: [['Python', 'daily'], ['C++', 'systems'], ['SQL', 'data']] },
  { group: 'Machine Learning', items: [['PyTorch', 'primary'], ['TensorFlow', ''], ['scikit-learn', ''], ['XGBoost', 'fraud'], ['LightGBM', 'gridsense'], ['SHAP', 'explain'], ['HF Transformers', '']] },
  { group: 'LLMs & Retrieval', items: [['GPTQ', 'quant'], ['Mixed precision', ''], ['Packed 4 bit', ''], ['QLoRA', 'finetune'], ['RAG', ''], ['HyDE', ''], ['SBERT', 'embed'], ['FAISS', 'index'], ['LLM evaluation', '']] },
  { group: 'Domains', items: [['NLP', ''], ['Computer Vision', ''], ['Speech · Whisper', 'asr'], ['Time series anomalies', ''], ['Multimodal fusion', ''], ['Few shot learning', 'current']] },
  { group: 'MLOps & Backend', items: [['Docker', ''], ['Kubernetes', ''], ['KEDA', 'autoscale'], ['Kafka', 'stream'], ['Redis', ''], ['PostgreSQL', ''], ['Prometheus', ''], ['Grafana', ''], ['FastAPI', ''], ['Flask', ''], ['Git · CI', '']] },
]

export const recognition = [
  { k: '2nd Runner Up', v: 'Codeair 2.0 Hackathon', d: 'A working AI system, end to end, under a hard clock.' },
  { k: 'Lab note', v: 'inference-lab.org', d: 'On the vocal load impulse response model behind voiceMonitor.' },
]

export const sections = [
  { id: 'top', label: 'Start' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'toolkit', label: 'Toolkit' },
  { id: 'recognition', label: 'Recognition' },
  { id: 'contact', label: 'Contact' },
]
