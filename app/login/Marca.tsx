/** Marca do site: coração marinho com A creme (ou o inverso, no rodapé). */
const Marca = ({ className = "", claro = false }: { className?: string; claro?: boolean }) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
    <path
      d="M16 29.2C9.6 24.6 1.6 18.6 1.6 10.9 1.6 6.4 5 3 9.2 3c2.9 0 5.4 1.6 6.8 4 1.4-2.4 3.9-4 6.8-4 4.2 0 7.6 3.4 7.6 7.9 0 7.7-8 13.7-14.4 18.3z"
      fill={claro ? "#FBF7EA" : "#16215E"}
    />
    <path
      d="M11.6 19.6 16 9.4l4.4 10.2M13.2 16h5.6"
      stroke={claro ? "#16215E" : "#FBF7EA"}
      strokeWidth="2.3"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default Marca;
