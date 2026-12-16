export function Logo({ href = '/' }: { href?: string }) {
  return (
    <a className="logo" href={href}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="none" stroke="#c49a58" strokeWidth="1.5" />
        <path d="M16 7c1.8 3.6 1.8 7.4 0 11-1.8-3.6-1.8-7.4 0-11zM16 18c-2.8-2-6.4-2.2-9-.4 2.8 2 6.2 2.2 9 .4zm0 0c2.8-2 6.4-2.2 9-.4-2.8 2-6.2 2.2-9 .4z" fill="#c49a58" />
        <path d="M10 22.5h12" stroke="#c49a58" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      Tequila Vault
    </a>
  )
}
