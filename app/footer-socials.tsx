import { business } from "./catalog";

const marks = {
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></>,
  TikTok: <path fill="currentColor" stroke="none" d="M14 2h3a5.5 5.5 0 0 0 5 5.2v3a9 9 0 0 1-5-1.7v7.2a6.6 6.6 0 1 1-6.6-6.6h.9v3.2a3.4 3.4 0 1 0 2.7 3.4Z" />,
  Facebook: <><circle cx="12" cy="12" r="9.3" /><path fill="currentColor" stroke="none" d="M13.8 21v-7h2.4l.4-2.8h-2.8V9.5c0-.9.3-1.4 1.4-1.4h1.5V5.6c-.6-.1-1.2-.2-2-.2-2.4 0-3.9 1.5-3.9 4v1.8H8.6V14h2.2v7Z" /></>,
};

export function FooterSocials() {
  const profiles = { Instagram: business.instagram, TikTok: business.tiktok, Facebook: business.facebook };
  return <div><strong>Follow us</strong><span className="footer-socials">
    {(Object.keys(marks) as (keyof typeof marks)[]).map(name => {
      const icon = <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">{marks[name]}</svg>;
      return profiles[name]
        ? <a key={name} href={profiles[name]} aria-label={name} target="_blank" rel="noopener noreferrer">{icon}</a>
        : <span key={name} role="img" aria-label={name + " profile unavailable"} title={name + " profile unavailable"}>{icon}</span>;
    })}
  </span></div>;
}
