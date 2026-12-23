import { Instagram, Link2, Mail, MapPin } from 'lucide-react';
import type { LandingContent } from '@/features/landing/types/content';
import { CrisisNote } from './crisis-note';
import styles from './landing-page.module.css';

type LandingFooterProps = {
  brand: LandingContent['brand'];
  contact: LandingContent['contact'];
  footer: LandingContent['footer'];
  professional: LandingContent['professional'];
  whatsappHref: string;
  onWhatsappClick: () => void;
};

export function LandingFooter({
  brand,
  contact,
  footer,
  professional,
  whatsappHref,
  onWhatsappClick,
}: LandingFooterProps) {
  return (
    <>
      <footer className={styles.footer} aria-label="Rodapé">
        <div className={styles.container}>
          <div className={styles.footerGrid}>
            <div className={styles.footerColumn}>
              <div className={styles.footerBrand}>
                <span>{brand.name}</span>
                <span className={styles.brandDivider}>|</span>
                <span>{brand.accent}</span>
              </div>

              <p className={styles.footerText}>{footer.description}</p>
              <CrisisNote className={styles.footerCrisis} />
            </div>

            <nav className={styles.footerColumn} aria-label="Links rápidos">
              <div className={styles.footerSectionTitle}>Links rápidos</div>
              <a href="#sobre" className={styles.footerLink}>
                Sobre
              </a>
              <a href="#como-funciona" className={styles.footerLink}>
                Como funciona
              </a>
              <a href="#faq" className={styles.footerLink}>
                FAQ
              </a>
              <a href="/privacidade/" className={styles.footerLink}>
                Privacidade
              </a>
            </nav>

            <div className={styles.footerColumn}>
              <div className={styles.footerSectionTitle}>Contato</div>

              <a
                href={`mailto:${contact.email}`}
                className={styles.footerContact}
                aria-label={`Enviar e-mail para ${contact.email}`}
              >
                <Mail size={16} aria-hidden="true" /> {contact.email}
              </a>

              <a
                href={`https://instagram.com/${contact.instagram.replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className={styles.footerContact}
                aria-label={`Abrir Instagram ${contact.instagram}`}
              >
                <Instagram size={16} aria-hidden="true" /> {contact.instagram}
              </a>

              <a
                href="https://linktr.ee/anapaulaboaventura.psi"
                target="_blank"
                rel="noreferrer"
                className={styles.footerContact}
                aria-label="Abrir página com outros links"
              >
                <Link2 size={16} aria-hidden="true" /> Outros links
              </a>

              <div className={styles.footerContact}>
                <MapPin size={16} aria-hidden="true" /> {footer.locationLabel}
              </div>
            </div>
          </div>

          <div className={styles.footerBottom}>
            © {new Date().getFullYear()} {professional.displayName}. CRP {professional.crp}. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        className={styles.floatButton}
        aria-label="Falar comigo no WhatsApp"
        onClick={onWhatsappClick}
      >
        <img
          src="/images/landing/whatsapp/Digital_Glyph_White_RGB_2026.svg"
          alt=""
          aria-hidden="true"
          className={styles.primaryButtonIcon}
          width={20}
          height={20}
        />
        <span>Fale comigo</span>
        <span className={styles.floatDot} aria-hidden="true" />
      </a>
    </>
  );
}
