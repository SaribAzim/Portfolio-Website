import { profile } from '../data/content'

export default function Contact({ toast }) {
  const copy = (text, label) => () => navigator.clipboard?.writeText(text).then(() => toast(`${label} copied`))
  const rows = [
    { k: 'Email', v: profile.email, href: `mailto:${profile.email}`, copy: profile.email },
    { k: 'LinkedIn', v: profile.linkedinLabel, href: profile.linkedin, copy: profile.linkedin, out: true },
    { k: 'GitHub', v: profile.githubLabel, href: profile.github, copy: profile.github, out: true },
    { k: 'Resume', v: 'Download PDF', href: import.meta.env.BASE_URL + profile.resume, file: true },
  ]
  return (
    <section className="contact" id="contact">
      <div className="contact-in">
        <div>
          <h2>Let’s build something that ships.</h2>
          <p>Open to research engineering and ML systems roles, and to collaborations on applied ML that has to work outside the notebook.</p>
        </div>
        <ul>
          {rows.map((r) => (
            <li key={r.k}>
              <a href={r.href} download={r.file} {...(r.out ? { target: '_blank', rel: 'noreferrer' } : {})}>
                <span>{r.k}</span>
                {r.v}
              </a>
              {r.copy && (
                <button onClick={copy(r.copy, r.k)} aria-label={`Copy ${r.k}`}>
                  Copy
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
      <footer>© 2026 Syed Sarib Azim, {profile.location}</footer>
    </section>
  )
}
