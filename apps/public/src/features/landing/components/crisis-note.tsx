type CrisisNoteProps = {
  className?: string;
};

export function CrisisNote({ className }: CrisisNoteProps) {
  return (
    <p className={className}>
      Este site não atende emergências. Em crise ou risco, ligue <a href="tel:188">188 (CVV)</a>,
      gratuito e 24 horas, ou <a href="tel:192">192 (SAMU)</a>.
    </p>
  );
}
