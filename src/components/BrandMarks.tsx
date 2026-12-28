import React, { useState } from 'react';

interface BrandMarkProps {
  size?: number;
  className?: string;
}

/**
 * Logo oficial de la especialidad adjuntado por el usuario:
 * Administración de Empresas y RR.HH. - Liceo Complejo Educacional Javiera Carrera
 * Encuadre centrado sobre el sello circular eliminando el margen superior blanco del archivo original.
 */
export const SpecialtyLogo: React.FC<BrandMarkProps> = ({
  size = 64,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-full bg-[#0D243C] border-2 border-[#F5B800] flex items-center justify-center shrink-0 ${className}`}
        aria-label="Logo Especialidad Administración de Empresas y RR.HH."
      >
        <svg
          viewBox="0 0 64 64"
          className="w-3/4 h-3/4"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="32" cy="32" r="27" stroke="#F5B800" strokeWidth="2" />
          <path
            d="M19 28C22 20 42 20 45 28"
            stroke="#5FA037"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect x="26" y="24" width="12" height="14" rx="1.5" fill="#F5B800" />
          <path
            d="M16 40C22 36 42 36 48 40"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-full overflow-hidden shrink-0 flex items-center justify-center ${className}`}
    >
      <img
        src="/assets/aistudio/specialty_logo_centered.png"
        alt="Logo Especialidad Administración de Empresas y RR.HH. - Liceo Complejo Educacional Javiera Carrera"
        className="w-full h-full object-contain block"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
      />
    </div>
  );
};

/**
 * Insignia oficial del Liceo Complejo Educacional Javiera Carrera adjuntada por el usuario.
 */
export const InstitutionalInsignia: React.FC<BrandMarkProps> = ({
  size = 64,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`shrink-0 flex items-center justify-center ${className}`}
        aria-label="Insignia Liceo Complejo Educacional Javiera Carrera"
      >
        <svg
          viewBox="0 0 80 88"
          className="w-full h-full drop-shadow-sm"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M40 4L72 15V43C72 62.5 57.5 76.8 40 84C22.5 76.8 8 62.5 8 43V15L40 4Z"
            fill="#0D243C"
            stroke="#76FF03"
            strokeWidth="3"
          />
          <text
            x="40"
            y="50"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="800"
            fontSize="13"
          >
            LCEJC
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`shrink-0 flex items-center justify-center ${className}`}
    >
      <img
        src="/assets/aistudio/InsigniaLCEJC_8e684780.png"
        alt="Liceo Complejo Educacional Javiera Carrera"
        className="w-full h-full object-contain drop-shadow-sm"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
      />
    </div>
  );
};
