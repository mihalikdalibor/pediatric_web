/**
 * Bagrík pre režim údržby — rovnaký medvedík ako v hlavičke webu,
 * len tentoraz v pracovnej prilbe a za pákami.
 *
 * Kresba žije v `public/udrzba.svg`, nie tu. Ten istý obrázok totiž potrebuje
 * aj `udrzba.php`, ktorý sa vykresľuje na serveri ešte pred načítaním
 * aplikácie — a dve kópie tej istej kresby by sa skôr či neskôr rozišli.
 * Animácie sú vnútri súboru, takže bežia aj cez `<img>`.
 */
export function MaintenanceScene({ className = "" }: { className?: string }) {
  return (
    <img
      src="/udrzba.svg"
      alt="Ilustrácia medvedíka v bagri – na stránke sa pracuje"
      width={520}
      height={380}
      className={`block w-full h-auto ${className}`}
    />
  );
}
