interface OrnamentIconProps {
  kind: number;
  className?: string;
}

export function OrnamentIcon({ kind, className = 'w-6 h-6' }: OrnamentIconProps) {
  switch (kind) {
    case 0: // Ruby Bauble with gold cap & ribbon bow
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="5.5" r="2" stroke="#F4C430" strokeWidth="1.6" />
          <rect x="13" y="7" width="6" height="3" rx="1" fill="#F4C430" />
          <circle cx="16" cy="19" r="9.5" fill="#E63946" />
          <ellipse cx="12.5" cy="15.5" rx="2.5" ry="4" transform="rotate(-25 12.5 15.5)" fill="#FF8FA3" fillOpacity="0.65" />
          <path d="M7.2 19.5C10.5 21.5 21.5 21.5 24.8 19.5" stroke="#F4C430" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 1: // Cute Gingerbread Man
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="9.5" r="4.8" fill="#C97B36" />
          <path d="M8.5 15.5C8.5 14.2 9.5 13.5 10.8 13.5H21.2C22.5 13.5 23.5 14.2 23.5 15.5C23.5 16.8 22.5 17.5 21.2 17.5H19.8L21.5 26.5C21.7 27.6 20.8 28.5 19.7 28.5C18.8 28.5 18 27.9 17.8 27L16.5 22H15.5L14.2 27C14 27.9 13.2 28.5 12.3 28.5C11.2 28.5 10.3 27.6 10.5 26.5L12.2 17.5H10.8C9.5 17.5 8.5 16.8 8.5 15.5Z" fill="#C97B36" />
          <circle cx="14.3" cy="8.8" r="0.85" fill="#FFFDF7" />
          <circle cx="17.7" cy="8.8" r="0.85" fill="#FFFDF7" />
          <path d="M14.2 11.2C15.1 12.1 16.9 12.1 17.8 11.2" stroke="#FFFDF7" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M13.5 14.8L16 16L18.5 14.8L18.5 16.8L16 15.6L13.5 16.8Z" fill="#E63946" />
          <circle cx="16" cy="18.8" r="1" fill="#FFFDF7" />
          <circle cx="16" cy="21.4" r="1" fill="#34D399" />
        </svg>
      );
    case 2: // Cute Mini Snowman
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="21.5" r="7" fill="#F8FAFC" />
          <circle cx="16" cy="12" r="5" fill="#FFFFFF" />
          <rect x="11" y="6.8" width="10" height="1.8" rx="0.9" fill="#1E293B" />
          <rect x="13" y="3" width="6" height="4.2" rx="0.8" fill="#1E293B" />
          <rect x="13" y="5.8" width="6" height="1.1" fill="#E63946" />
          <circle cx="14.4" cy="11.2" r="0.75" fill="#1E293B" />
          <circle cx="17.6" cy="11.2" r="0.75" fill="#1E293B" />
          <path d="M16 12.2L19.5 13L16 13.8Z" fill="#F97316" />
          <path d="M11.6 15.8C13.5 16.8 18.5 16.8 20.4 15.8" stroke="#E63946" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M18.2 16.3L19.5 20" stroke="#E63946" strokeWidth="2" strokeLinecap="round" />
          <circle cx="16" cy="20.2" r="0.9" fill="#334155" />
          <circle cx="16" cy="23.2" r="0.9" fill="#334155" />
        </svg>
      );
    case 3: // Cozy Christmas Stocking
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M12 9H21V19.5C21 21.8 19.6 23.6 17.5 24.4L13.2 26.2C10.9 27.1 8.4 25.9 7.8 23.6C7.2 21.4 8.6 19.2 10.8 18.7L12 18.4V9Z" fill="#E63946" />
          <rect x="10.5" y="6" width="12" height="4.8" rx="2.4" fill="#FFFDF9" />
          <circle cx="11.5" cy="22.8" r="2.6" fill="#FFB3BA" fillOpacity="0.45" />
          <path d="M19 6V4.2C19 3.5 19.8 3 20.5 3.4" stroke="#F4C430" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 4: // Gift Box with Bow
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <rect x="6.5" y="13" width="19" height="14" rx="2.5" fill="#E11D48" />
          <rect x="5.5" y="10" width="21" height="4.5" rx="1.5" fill="#FB7185" />
          <rect x="14.2" y="10" width="3.6" height="17" fill="#FDE047" />
          <path d="M16 10C13.2 10 10.8 7.8 11.8 5.8C12.7 4 15.2 5.6 16 10Z" fill="#FDE047" />
          <path d="M16 10C18.8 10 21.2 7.8 20.2 5.8C19.3 4 16.8 5.6 16 10Z" fill="#FDE047" />
        </svg>
      );
    case 5: // Golden Bell with Red Bow
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="24.8" r="2.3" fill="#D97706" />
          <path d="M16 7.5C11.8 7.5 9.5 10.8 9.2 15.2L7.5 22.5C7.3 23.3 7.9 24 8.7 24H23.3C24.1 24 24.7 23.3 24.5 22.5L22.8 15.2C22.5 10.8 20.2 7.5 16 7.5Z" fill="#FBBF24" />
          <path d="M12.5 12C11.8 14.5 11.2 17.5 10.5 20.5" stroke="#FEF3C7" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M11.5 7.2L16 9L20.5 7.2L19.5 4.8L16 7.2L12.5 4.8Z" fill="#E63946" />
          <circle cx="16" cy="7.5" r="1.5" fill="#BE123C" />
        </svg>
      );
    case 6: // Sparkling Crystal Star
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M16 3.5L19.4 11.2L27.8 12.1L21.5 17.7L23.3 26L16 21.7L8.7 26L10.5 17.7L4.2 12.1L12.6 11.2L16 3.5Z" fill="#FDE047" stroke="#F59E0B" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M16 6.8L17.8 12.4L23.5 13L19.1 16.8L20.3 22.3L16 19.5" fill="#FEF9C3" fillOpacity="0.6" />
        </svg>
      );
    case 7: // Peppermint Candy Cane
    default:
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M12 12.5C12 8.9 14.9 6 18.5 6C22.1 6 25 8.9 25 12.5" stroke="#FFFDF9" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M12 12.5V26" stroke="#FFFDF9" strokeWidth="4.6" strokeLinecap="round" />
          <path d="M12 12.5C12 9.4 14.3 6.8 17.3 6.1M23.6 8.6C24.5 9.7 25 11 25 12.5M12 17V19.5M12 22.5V25" stroke="#E63946" strokeWidth="4.6" strokeLinecap="round" />
          <circle cx="12" cy="14" r="1.8" fill="#10B981" />
        </svg>
      );
  }
}
